import { Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { logActivity } from '../services/auditService.js';

export async function getAnalytics(req: AuthenticatedRequest, res: Response) {
  try {
    const totalStudents = await prisma.user.count({ where: { role: 'STUDENT' } });
    const totalProviders = await prisma.user.count({ where: { role: 'PROVIDER' } });
    const totalScholarships = await prisma.scholarship.count();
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
      c.universities.forEach((u: any) => (count += u.scholarships.length));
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
