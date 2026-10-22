import { Request, Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { calculateMatchScore } from '../services/matchingService.js';
import { checkEligibility } from '../services/eligibilityService.js';
import { parseDeadline } from '../services/deadlineService.js';
import { calculateReadiness } from '../services/readinessService.js';
import { logActivity } from '../services/auditService.js';
import { cache } from '../services/cacheService.js';

export async function getScholarships(req: AuthenticatedRequest, res: Response) {
  try {
    const isPublicQuery = !req.user || req.user.role !== 'STUDENT';
    const cacheKey = isPublicQuery ? `scholarships:${JSON.stringify(req.query)}` : null;
    if (cacheKey) {
      const cached = cache.get<any>(cacheKey);
      if (cached) return res.json(cached);
    }
    const {
      search,
      country,
      degreeLevel,
      fundingType,
      fieldOfStudy,
      minGpa,
      urgentOnly,
      isUniversitySpecific,
      sort = 'deadline'
    } = req.query;

    const whereClause: any = {};

    if (req.user?.role !== 'ADMIN') {
      whereClause.approvalStatus = 'APPROVED';
    }

    if (isUniversitySpecific === 'true') {
      whereClause.isUniversitySpecific = true;
    }

    if (search && typeof search === 'string') {
      const q = search.trim();
      whereClause.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { fieldOfStudy: { contains: q } },
        { university: { name: { contains: q } } },
        { university: { country: { name: { contains: q } } } }
      ];
    }

    if (country && typeof country === 'string' && country !== 'all') {
      whereClause.university = {
        country: {
          code: country.toUpperCase()
        }
      };
    }

    if (degreeLevel && typeof degreeLevel === 'string' && degreeLevel !== 'all') {
      whereClause.degreeLevel = { contains: degreeLevel };
    }

    if (fundingType && typeof fundingType === 'string' && fundingType !== 'all') {
      whereClause.fundingType = fundingType;
    }

    if (fieldOfStudy && typeof fieldOfStudy === 'string' && fieldOfStudy !== 'all') {
      whereClause.OR = [
        { fieldOfStudy: { contains: fieldOfStudy } },
        { fieldOfStudy: 'All Fields' }
      ];
    }

    if (minGpa && !isNaN(Number(minGpa))) {
      whereClause.minGpa = { lte: Number(minGpa) };
    }

    const scholarships = await prisma.scholarship.findMany({
      where: whereClause,
      include: {
        provider: true,
        university: {
          include: { country: true }
        }
      },
      orderBy:
        sort === 'gpa'
          ? { minGpa: 'asc' }
          : sort === 'recent'
          ? { createdAt: 'desc' }
          : { applicationDeadline: 'asc' }
    });

    // If user is a student, compute match score
    let studentProfile: any = null;
    if (req.user && req.user.role === 'STUDENT') {
      studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: req.user.id }
      });
    }

    const enriched = scholarships.map(sch => {
      const deadlineInfo = parseDeadline(sch.applicationDeadline);
      let matchInfo = null;

      if (studentProfile) {
        matchInfo = calculateMatchScore(studentProfile, sch);
      }

      return {
        ...sch,
        deadlineInfo,
        matchInfo
      };
    });

    const filtered = urgentOnly === 'true'
      ? enriched.filter(s => s.deadlineInfo.urgency === 'CRITICAL')
      : enriched;

    const responsePayload = {
      total: filtered.length,
      scholarships: filtered
    };

    if (cacheKey) {
      cache.set(cacheKey, responsePayload, 30000);
    }

    return res.json(responsePayload);
  } catch (error: any) {
    console.error('getScholarships error:', error);
    return res.status(500).json({ error: 'Failed to retrieve scholarships' });
  }
}

export async function getScholarshipById(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;

    const scholarship = await prisma.scholarship.findUnique({
      where: { id },
      include: {
        provider: true,
        university: {
          include: { country: true }
        },
        successStories: {
          take: 2
        }
      }
    });

    if (!scholarship) {
      return res.status(404).json({ error: 'Scholarship not found' });
    }

    const deadlineInfo = parseDeadline(scholarship.applicationDeadline);

    let matchResult = null;
    let eligibilityResult = null;
    let applicationStatus: string | null = null;
    let readinessResult = null;
    let isSaved = false;

    if (req.user && req.user.role === 'STUDENT') {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: req.user.id }
      });

      if (studentProfile) {
        matchResult = calculateMatchScore(studentProfile, scholarship);
        eligibilityResult = checkEligibility(studentProfile, scholarship);

        // Fetch student's documents
        const userDocs = await prisma.document.findMany({
          where: { userId: req.user.id },
          include: { docType: true }
        });
        const uploadedCodes = userDocs.map(d => d.docType.code);
        const requiredCodes = scholarship.requiredDocuments.split(',').map((c: string) => c.trim());

        readinessResult = calculateReadiness(
          studentProfile.completionPercentage,
          eligibilityResult.status === 'Eligible',
          requiredCodes,
          uploadedCodes,
          scholarship.applicationDeadline
        );
      }

      const existingApp = await prisma.application.findUnique({
        where: {
          studentId_scholarshipId: {
            studentId: req.user.id,
            scholarshipId: scholarship.id
          }
        }
      });
      if (existingApp) {
        applicationStatus = existingApp.status;
      }

      const saved = await prisma.savedScholarship.findUnique({
        where: {
          studentId_scholarshipId: {
            studentId: req.user.id,
            scholarshipId: scholarship.id
          }
        }
      });
      isSaved = !!saved;
    }

    return res.json({
      ...scholarship,
      deadlineInfo,
      matchResult,
      eligibilityResult,
      applicationStatus,
      readinessResult,
      isSaved
    });
  } catch (error: any) {
    console.error('getScholarshipById error:', error);
    return res.status(500).json({ error: 'Failed to retrieve scholarship details' });
  }
}

export async function compareScholarships(req: Request, res: Response) {
  try {
    const { ids } = req.body; // array of up to 4 scholarship IDs
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Array of scholarship ids is required' });
    }

    const items = await prisma.scholarship.findMany({
      where: { id: { in: ids.slice(0, 4) } },
      include: {
        provider: true,
        university: {
          include: { country: true }
        }
      }
    });

    const parsed = items.map(sch => ({
      ...sch,
      deadlineInfo: parseDeadline(sch.applicationDeadline)
    }));

    return res.json({ items: parsed });
  } catch (error: any) {
    console.error('compareScholarships error:', error);
    return res.status(500).json({ error: 'Failed to compare scholarships' });
  }
}

export async function reportScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;
    const { reason, details } = req.body;

    await logActivity(
      prisma,
      req.user?.id || null,
      'SCHOLARSHIP_REPORTED',
      'SCHOLARSHIP',
      `Flagged as suspicious/incorrect: ${reason} - ${details}`,
      id,
      req.ip
    );

    return res.json({ message: 'Thank you. The report has been recorded and submitted for administrative review.' });
  } catch (error: any) {
    console.error('reportScholarship error:', error);
    return res.status(500).json({ error: 'Failed to submit report' });
  }
}

export async function getUniversityScholarshipOffers(req: Request, res: Response) {
  try {
    const { country } = req.query;
    const cacheKey = `uni_offers:${country || 'all'}`;
    const cached = cache.get<any>(cacheKey);
    if (cached) return res.json(cached);

    const whereClause: any = {
      isUniversitySpecific: true
    };

    if (country && typeof country === 'string' && country !== 'all') {
      whereClause.university = {
        country: {
          code: country.toUpperCase()
        }
      };
    }

    const offers = await prisma.scholarship.findMany({
      where: whereClause,
      include: {
        provider: true,
        university: {
          include: { country: true }
        }
      },
      orderBy: {
        applicationDeadline: 'asc'
      }
    });

    const parsed = offers.map(sch => ({
      ...sch,
      deadlineInfo: parseDeadline(sch.applicationDeadline)
    }));

    const responsePayload = {
      total: parsed.length,
      offers: parsed
    };

    cache.set(cacheKey, responsePayload, 30000);

    return res.json(responsePayload);
  } catch (error: any) {
    console.error('getUniversityScholarshipOffers error:', error);
    return res.status(500).json({ error: 'Failed to retrieve university scholarship offers' });
  }
}
