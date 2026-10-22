import { Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { logActivity } from '../services/auditService.js';
import { parseDeadline } from '../services/deadlineService.js';
import { Notification, ProviderProfile, User } from '../models/index.js';
import { cache } from '../services/cacheService.js';

export async function getAnalytics(req: AuthenticatedRequest, res: Response) {
  try {
    const totalStudents = await prisma.user.count({ where: { role: 'STUDENT' } });
    const totalProviders = await prisma.user.count({ where: { role: 'PROVIDER' } });
    const totalScholarships = await prisma.scholarship.count();
    const pendingScholarships = await prisma.scholarship.count({ where: { approvalStatus: 'PENDING' } });
    const approvedScholarships = await prisma.scholarship.count({ where: { approvalStatus: 'APPROVED' } });
    const totalApplications = await prisma.application.count();

    // Applications by status
    const statusGroups = await prisma.application.groupBy({
      by: ['status'],
      _count: { status: true }
    });

    const applicationsByStatus: Record<string, number> = {};
    statusGroups.forEach((g: any) => {
      applicationsByStatus[g.status] = g._count.status;
    });

    // Top Countries by available scholarships
    const countries = await prisma.country.findMany({
      include: {
        universities: {
          include: {
            scholarships: true
          }
        }
      }
    });

    const countryStats = countries.map((c: any) => {
      let count = 0;
      (c.universities || []).forEach((u: any) => {
        count += (u.scholarships?.length || u._count?.scholarships || 0);
      });
      return {
        country: c.name,
        code: c.code,
        flag: c.code,
        scholarshipCount: count
      };
    }).sort((a: any, b: any) => b.scholarshipCount - a.scholarshipCount);

    // Success Rate calculation
    const selectedCount = applicationsByStatus['Selected'] || 0;
    const reviewedCount = (applicationsByStatus['Selected'] || 0) + (applicationsByStatus['Rejected'] || 0);
    const successRate = reviewedCount > 0 ? Math.round((selectedCount / reviewedCount) * 100) : 75;

    return res.json({
      summary: {
        totalStudents,
        totalProviders,
        totalScholarships,
        pendingScholarships,
        approvedScholarships,
        totalApplications,
        successRate: `${successRate}%`
      },
      applicationsByStatus,
      countryStats,
      popularFields: [
        { name: 'Computer Science & AI', count: 4 },
        { name: 'Engineering & Technology', count: 3 },
        { name: 'Public Policy & Governance', count: 2 },
        { name: 'Physical & Natural Sciences', count: 2 }
      ]
    });
  } catch (error: any) {
    console.error('getAnalytics error:', error);
    return res.status(500).json({ error: 'Failed to generate analytics' });
  }
}

export async function getUsers(req: AuthenticatedRequest, res: Response) {
  try {
    const { role } = req.query;
    const where: any = {};
    if (role && typeof role === 'string' && role !== 'ALL') {
      where.role = role.toUpperCase();
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
        studentProfile: {
          select: {
            gpa: true,
            educationLevel: true,
            fieldOfStudy: true,
            completionPercentage: true
          }
        },
        providerProfile: {
          select: {
            organizationName: true,
            type: true,
            isVerified: true
          }
        },
        _count: {
          select: {
            applications: true,
            documents: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(users);
  } catch (error: any) {
    console.error('getUsers error:', error);
    return res.status(500).json({ error: 'Failed to retrieve users' });
  }
}

export async function verifyProvider(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;
    const { isVerified } = req.body;

    const provider = await prisma.providerProfile.update({
      where: { id },
      data: { isVerified: !!isVerified }
    });

    // Also update verified flag on all their scholarships
    await prisma.scholarship.updateMany({
      where: { providerId: id },
      data: { isVerified: !!isVerified }
    });

    await logActivity(
      prisma,
      req.user!.id,
      'PROVIDER_VERIFIED',
      'PROVIDER',
      `Provider verification set to ${isVerified}`,
      id
    );

    return res.json({ message: 'Provider status updated', provider });
  } catch (error: any) {
    console.error('verifyProvider error:', error);
    return res.status(500).json({ error: 'Failed to verify provider' });
  }
}

export async function verifyScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;
    const { isVerified } = req.body;

    const scholarship = await prisma.scholarship.update({
      where: { id },
      data: { isVerified: !!isVerified }
    });

    await logActivity(
      prisma,
      req.user!.id,
      'SCHOLARSHIP_VERIFIED',
      'SCHOLARSHIP',
      `Scholarship verification set to ${isVerified}`,
      id
    );

    return res.json({ message: 'Scholarship status updated', scholarship });
  } catch (error: any) {
    console.error('verifyScholarship error:', error);
    return res.status(500).json({ error: 'Failed to verify scholarship' });
  }
}

export async function getAuditLogs(req: AuthenticatedRequest, res: Response) {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: {
          select: { name: true, email: true, role: true }
        }
      },
      orderBy: { timestamp: 'desc' },
      take: 50
    });

    return res.json(logs);
  } catch (error: any) {
    console.error('getAuditLogs error:', error);
    return res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
}

export async function getAllScholarships(req: AuthenticatedRequest, res: Response) {
  try {
    const { status, type, search } = req.query;
    const where: any = {};

    if (status && status !== 'ALL') {
      where.approvalStatus = status;
    }

    if (type === 'UNIVERSITY') {
      where.isUniversitySpecific = true;
    } else if (type === 'PROVIDER') {
      where.isUniversitySpecific = false;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { fieldOfStudy: { contains: q } }
      ];
    }

    const scholarships = await prisma.scholarship.findMany({
      where,
      include: {
        provider: true,
        university: {
          include: { country: true }
        },
        _count: {
          select: { applications: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const parsed = scholarships.map((s: any) => ({
      ...s,
      deadlineInfo: parseDeadline(s.applicationDeadline)
    }));

    return res.json(parsed);
  } catch (error: any) {
    console.error('getAllScholarships error:', error);
    return res.status(500).json({ error: 'Failed to retrieve scholarships for administration' });
  }
}

export async function approveScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;

    const scholarship = await prisma.scholarship.update({
      where: { id },
      data: {
        approvalStatus: 'APPROVED',
        isVerified: true,
        adminRemarks: ''
      }
    });

    if (scholarship.providerId) {
      const provider = await ProviderProfile.findById(scholarship.providerId);
      if (provider) {
        await Notification.create({
          userId: provider.userId,
          title: 'Scholarship Proposal Approved',
          message: `Your scholarship "${scholarship.title}" has been approved by the Administration and is now live in the global catalog.`,
          type: 'SYSTEM',
          isRead: false,
          link: `/scholarships/${scholarship.id}`
        });
      }
    }

    await logActivity(
      prisma,
      req.user!.id,
      'SCHOLARSHIP_APPROVED',
      'SCHOLARSHIP',
      `Admin approved scholarship proposal: ${scholarship.title}`,
      scholarship.id
    );

    cache.invalidatePrefix('scholarships');
    cache.invalidatePrefix('uni_offers');
    return res.json({ message: 'Scholarship proposal approved successfully', scholarship });
  } catch (error: any) {
    console.error('approveScholarship error:', error);
    return res.status(500).json({ error: 'Failed to approve scholarship' });
  }
}

export async function declineScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;
    const { reason } = req.body;

    const scholarship = await prisma.scholarship.update({
      where: { id },
      data: {
        approvalStatus: 'REJECTED',
        isVerified: false,
        adminRemarks: reason || 'Proposal does not fulfill publication criteria.'
      }
    });

    if (scholarship.providerId) {
      const provider = await ProviderProfile.findById(scholarship.providerId);
      if (provider) {
        await Notification.create({
          userId: provider.userId,
          title: 'Scholarship Proposal Declined',
          message: `Your scholarship proposal "${scholarship.title}" was declined by the Administration. Reason: ${reason || 'Does not fulfill publication criteria.'}`,
          type: 'SYSTEM',
          isRead: false,
          link: '/provider'
        });
      }
    }

    await logActivity(
      prisma,
      req.user!.id,
      'SCHOLARSHIP_DECLINED',
      'SCHOLARSHIP',
      `Admin declined proposal: ${scholarship.title} - Reason: ${reason}`,
      scholarship.id
    );

    cache.invalidatePrefix('scholarships');
    cache.invalidatePrefix('uni_offers');
    return res.json({ message: 'Scholarship proposal declined', scholarship });
  } catch (error: any) {
    console.error('declineScholarship error:', error);
    return res.status(500).json({ error: 'Failed to decline scholarship' });
  }
}

export async function deleteScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;

    const scholarship = await prisma.scholarship.findUnique({ where: { id } });
    if (!scholarship) {
      return res.status(404).json({ error: 'Scholarship not found' });
    }

    await prisma.scholarship.delete({ where: { id } });

    await logActivity(
      prisma,
      req.user!.id,
      'SCHOLARSHIP_DELETED',
      'SCHOLARSHIP',
      `Admin deleted scholarship: ${scholarship.title}`,
      id
    );

    cache.invalidatePrefix('scholarships');
    cache.invalidatePrefix('uni_offers');
    return res.json({ message: 'Scholarship deleted successfully' });
  } catch (error: any) {
    console.error('deleteScholarship error:', error);
    return res.status(500).json({ error: 'Failed to delete scholarship' });
  }
}

export async function getAllApplications(req: AuthenticatedRequest, res: Response) {
  try {
    const { status, search } = req.query;
    const where: any = {};

    if (status && status !== 'ALL') {
      where.status = status;
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        student: {
          include: { studentProfile: true }
        },
        scholarship: {
          include: {
            university: { include: { country: true } },
            provider: true
          }
        },
        documents: true
      },
      orderBy: { createdAt: 'desc' }
    });

    let filtered = applications;
    if (search && typeof search === 'string' && search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = applications.filter((app: any) =>
        app.student?.name?.toLowerCase().includes(q) ||
        app.student?.email?.toLowerCase().includes(q) ||
        app.scholarship?.title?.toLowerCase().includes(q) ||
        app.scholarship?.university?.name?.toLowerCase().includes(q) ||
        app.scholarship?.provider?.organizationName?.toLowerCase().includes(q)
      );
    }

    return res.json(filtered);
  } catch (error: any) {
    console.error('getAllApplications error:', error);
    return res.status(500).json({ error: 'Failed to retrieve applications' });
  }
}
