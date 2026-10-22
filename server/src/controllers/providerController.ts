import { Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { parseDeadline } from '../services/deadlineService.js';
import { logActivity } from '../services/auditService.js';
import { Notification, User } from '../models/index.js';
import { cache } from '../services/cacheService.js';

export async function getProviderDashboard(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const provider = await prisma.providerProfile.findUnique({
      where: { userId },
      include: {
        scholarships: {
          include: {
            applications: {
              include: {
                student: {
                  include: { studentProfile: true }
                }
              }
            }
          }
        }
      }
    });

    if (!provider) {
      return res.status(404).json({ error: 'Provider profile not found' });
    }

    const totalScholarships = provider.scholarships.length;
    let totalApplications = 0;
    let pendingCount = 0;
    let approvedCount = 0;
    let rejectedCount = 0;

    const statusCounts: Record<string, number> = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0
    };

    provider.scholarships.forEach((s: any) => {
      if (s.approvalStatus === 'PENDING') pendingCount++;
      else if (s.approvalStatus === 'REJECTED') rejectedCount++;
      else approvedCount++;

      totalApplications += s.applications.length;
      s.applications.forEach((a: any) => {
        if (statusCounts[a.status] !== undefined) {
          statusCounts[a.status]++;
        }
      });
    });

    return res.json({
      provider,
      stats: {
        totalScholarships,
        totalApplications,
        statusCounts,
        proposalStats: {
          pendingCount,
          approvedCount,
          rejectedCount
        }
      }
    });
  } catch (error: any) {
    console.error('getProviderDashboard error:', error);
    return res.status(500).json({ error: 'Failed to fetch provider dashboard' });
  }
}

export async function getProviderScholarships(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const provider = await prisma.providerProfile.findUnique({ where: { userId } });
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }

    const scholarships = await prisma.scholarship.findMany({
      where: { providerId: provider.id },
      include: {
        university: { include: { country: true } },
        _count: {
          select: { applications: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const parsed = scholarships.map(s => ({
      ...s,
      deadlineInfo: parseDeadline(s.applicationDeadline)
    }));

    return res.json(parsed);
  } catch (error: any) {
    console.error('getProviderScholarships error:', error);
    return res.status(500).json({ error: 'Failed to retrieve scholarships' });
  }
}

export async function createScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const provider = await prisma.providerProfile.findUnique({ where: { userId } });
    if (!provider) {
      return res.status(404).json({ error: 'Provider profile not found' });
    }

    const {
      title,
      description,
      amount,
      fundingType = 'Full',
      degreeLevel = 'Masters',
      fieldOfStudy = 'All Fields',
      minGpa = 3.0,
      minIelts,
      minToefl,
      eligibleCountries = 'All Countries',
      requiredDocuments = 'TRANSCRIPT,CV,SOP,LOR',
      applicationDeadline,
      universityId,
      officialLink
    } = req.body;

    if (!title || !description || !amount || !applicationDeadline) {
      return res.status(400).json({ error: 'Title, description, award amount, and deadline are required' });
    }

    const scholarship = await prisma.scholarship.create({
      data: {
        providerId: provider.id,
        universityId: universityId || null,
        title,
        description,
        amount,
        fundingType,
        degreeLevel,
        fieldOfStudy,
        minGpa: parseFloat(minGpa) || 3.0,
        minIelts: minIelts ? parseFloat(minIelts) : null,
        minToefl: minToefl ? parseInt(minToefl) : null,
        eligibleCountries,
        requiredDocuments,
        applicationDeadline: new Date(applicationDeadline),
        isVerified: false,
        approvalStatus: 'PENDING',
        adminRemarks: '',
        officialLink: officialLink || 'https://meritsphere.edu'
      }
    });

    // Notify administrators of the new proposal
    const adminUser = await User.findOne({ role: 'ADMIN' });
    if (adminUser) {
      await Notification.create({
        userId: adminUser._id,
        title: 'New Scholarship Proposal Awaiting Review',
        message: `${provider.organizationName} submitted a new proposal: "${title}". Please review and approve or decline in the Admin section.`,
        type: 'SYSTEM',
        isRead: false,
        link: '/admin'
      });
    }

    await logActivity(
      prisma,
      userId,
      'SCHOLARSHIP_PROPOSED',
      'SCHOLARSHIP',
      `Submitted scholarship proposal: ${title} (Awaiting Admin Review)`,
      scholarship.id
    );

    cache.invalidatePrefix('scholarships');
    cache.invalidatePrefix('uni_offers');
    return res.status(201).json({
      message: 'Scholarship proposal submitted successfully! It is now pending administrative review and will appear in the catalog once approved.',
      scholarship
    });
  } catch (error: any) {
    console.error('createScholarship error:', error);
    return res.status(500).json({ error: 'Failed to create scholarship' });
  }
}

export async function updateScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const provider = await prisma.providerProfile.findUnique({ where: { userId } });
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }

    const existing = await prisma.scholarship.findFirst({
      where: { id, providerId: provider.id }
    });
    if (!existing) {
      return res.status(404).json({ error: 'Scholarship not found or unauthorized' });
    }

    const updated = await prisma.scholarship.update({
      where: { id },
      data: {
        ...req.body,
        minGpa: req.body.minGpa ? parseFloat(req.body.minGpa) : undefined,
        minIelts: req.body.minIelts ? parseFloat(req.body.minIelts) : undefined,
        minToefl: req.body.minToefl ? parseInt(req.body.minToefl) : undefined,
        applicationDeadline: req.body.applicationDeadline ? new Date(req.body.applicationDeadline) : undefined,
        approvalStatus: 'PENDING',
        isVerified: false,
        adminRemarks: ''
      }
    });

    // Notify administrators of the revised proposal
    const adminUser = await User.findOne({ role: 'ADMIN' });
    if (adminUser) {
      await Notification.create({
        userId: adminUser._id,
        title: 'Scholarship Proposal Revised & Resubmitted',
        message: `${provider.organizationName} updated and resubmitted proposal: "${updated.title}". Awaiting administrative review.`,
        type: 'SYSTEM',
        isRead: false,
        link: '/admin'
      });
    }

    await logActivity(
      prisma,
      userId,
      'SCHOLARSHIP_RESUBMITTED',
      'SCHOLARSHIP',
      `Resubmitted revised scholarship proposal: ${updated.title} (Awaiting Admin Review)`,
      updated.id
    );

    cache.invalidatePrefix('scholarships');
    cache.invalidatePrefix('uni_offers');
    return res.json({
      message: 'Scholarship proposal revised and submitted for review! It will appear in the catalog once approved by an administrator.',
      scholarship: updated
    });
  } catch (error: any) {
    console.error('updateScholarship error:', error);
    return res.status(500).json({ error: 'Failed to update scholarship proposal' });
  }
}

export async function deleteScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    const provider = await prisma.providerProfile.findUnique({ where: { userId } });
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }

    await prisma.scholarship.deleteMany({
      where: { id, providerId: provider.id }
    });

    cache.invalidatePrefix('scholarships');
    cache.invalidatePrefix('uni_offers');
    return res.json({ message: 'Scholarship deleted successfully' });
  } catch (error: any) {
    console.error('deleteScholarship error:', error);
    return res.status(500).json({ error: 'Failed to delete scholarship' });
  }
}

export async function getProviderApplicants(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const provider = await prisma.providerProfile.findUnique({ where: { userId } });
    if (!provider) {
      return res.status(404).json({ error: 'Provider not found' });
    }

    const applications = await prisma.application.findMany({
      where: {
        scholarship: { providerId: provider.id }
      },
      include: {
        scholarship: true,
        student: {
          include: { studentProfile: true }
        },
        documents: {
          include: {
            document: { include: { docType: true } }
          }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    return res.json(applications);
  } catch (error: any) {
    console.error('getProviderApplicants error:', error);
    return res.status(500).json({ error: 'Failed to fetch applicants' });
  }
}
