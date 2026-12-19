import { Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { calculateReadiness } from '../services/readinessService.js';
import { checkEligibility } from '../services/eligibilityService.js';
import { parseDeadline } from '../services/deadlineService.js';
import { checkAndAwardAchievements } from '../services/achievementService.js';
import { logActivity } from '../services/auditService.js';

export async function getStudentApplications(req: AuthenticatedRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const applications = await prisma.application.findMany({
      where: { studentId },
      include: {
        scholarship: {
          include: {
            provider: true,
            university: { include: { country: true } }
          }
        },
        documents: {
          include: {
            document: {
              include: { docType: true }
            }
          }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    const parsed = applications.map(app => ({
      ...app,
      scholarship: {
        ...app.scholarship,
        deadlineInfo: parseDeadline(app.scholarship.applicationDeadline)
      }
    }));

    return res.json(parsed);
  } catch (error: any) {
    console.error('getStudentApplications error:', error);
    return res.status(500).json({ error: 'Failed to retrieve applications' });
  }
}

export async function submitOrSaveApplication(req: AuthenticatedRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const { scholarshipId, status = 'Applied', remarks, documentIds = [] } = req.body;

    if (!scholarshipId) {
      return res.status(400).json({ error: 'Scholarship ID is required' });
    }

    const scholarship = await prisma.scholarship.findUnique({
      where: { id: scholarshipId }
    });
    if (!scholarship) {
      return res.status(404).json({ error: 'Scholarship not found' });
    }

    const student = await prisma.user.findUnique({
      where: { id: studentId },
      include: {
        studentProfile: true,
        documents: { include: { docType: true } }
      }
    });

    // Compute readiness score
    let readinessScore = 50;
    if (student?.studentProfile) {
      const eligibility = checkEligibility(student.studentProfile, scholarship);
      const userDocCodes = (student.documents || []).map((d: any) => d.docType?.code).filter(Boolean);
      const requiredCodes = typeof scholarship.requiredDocuments === 'string'
        ? scholarship.requiredDocuments.split(',').map((s: any) => s.trim()).filter(Boolean)
        : [];
      const readiness = calculateReadiness(
        student.studentProfile.completionPercentage,
        eligibility.status === 'Eligible',
        requiredCodes,
        userDocCodes,
        scholarship.applicationDeadline
      );
      readinessScore = readiness.score;
    }

    // Upsert application
    const application = await prisma.application.upsert({
      where: {
        studentId_scholarshipId: { studentId, scholarshipId }
      },
      create: {
        studentId,
        scholarshipId,
        status,
        remarks,
        readinessScore
      },
      update: {
        status,
        remarks: remarks !== undefined ? remarks : undefined,
        readinessScore
      }
    });

    // Link documents if provided
    if (Array.isArray(documentIds) && documentIds.length > 0) {
      for (const docId of documentIds) {
        await prisma.applicationDocumentLink.upsert({
          where: {
            applicationId_documentId: {
              applicationId: application.id,
              documentId: docId
            }
          },
          create: {
            applicationId: application.id,
            documentId: docId
          },
          update: {}
        });
      }
    }

    await checkAndAwardAchievements(prisma, studentId);
    await logActivity(
      prisma,
      studentId,
      'APPLICATION_SUBMITTED',
      'APPLICATION',
      `Application updated to status: ${status}`,
      application.id
    );

    return res.status(201).json({
      message: 'Application recorded successfully',
      application
    });
  } catch (error: any) {
    console.error('submitOrSaveApplication error:', error);
    return res.status(500).json({ error: 'Failed to submit application' });
  }
}

export async function updateApplicationStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const id = req.params.id as string;
    const { status, remarks } = req.body;

    const validStatuses = [
      'Saved',
      'Preparing',
      'Documents Ready',
      'Applied',
      'Under Review',
      'Shortlisted',
      'Interview',
      'Selected',
      'Rejected'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const application: any = await prisma.application.update({
      where: { id },
      data: {
        status,
        remarks: remarks !== undefined ? remarks : undefined
      },
      include: {
        scholarship: true,
        student: true
      }
    });

    // Notify student about status change
    await prisma.notification.create({
      data: {
        userId: application.studentId,
        title: `Application Status: ${status}`,
        message: `Your application for "${application.scholarship?.title || 'Scholarship'}" is now "${status}".${remarks ? ` Note: ${remarks}` : ''}`,
        type: 'STATUS',
        link: '/dashboard'
      }
    });

    await checkAndAwardAchievements(prisma, application.studentId);
    await logActivity(
      prisma,
      req.user?.id || null,
      'APPLICATION_STATUS_UPDATED',
      'APPLICATION',
      `Application status set to ${status}`,
      application.id
    );

    return res.json({ message: 'Status updated successfully', application });
  } catch (error: any) {
    console.error('updateApplicationStatus error:', error);
    return res.status(500).json({ error: 'Failed to update application status' });
  }
}
