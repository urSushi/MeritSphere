import { Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { calculateMatchScore } from '../services/matchingService.js';
import { parseDeadline } from '../services/deadlineService.js';
import { checkAndAwardAchievements } from '../services/achievementService.js';
import { runScholarshipSimulation } from '../services/simulatorService.js';
import { buildWorkloadPlan } from '../services/workloadPlannerService.js';

function computeProfileCompletion(profile: any): number {
  let score = 20; // base account
  if (profile.fieldOfStudy) score += 15;
  if (profile.educationLevel) score += 10;
  if (profile.gpa && profile.gpa > 0) score += 15;
  if (profile.skills && profile.skills.trim().length > 0) score += 10;
  if (profile.achievements && profile.achievements.trim().length > 0) score += 10;
  if (profile.preferredCountry && profile.preferredCountry.trim().length > 0) score += 10;
  if (profile.ieltsScore || profile.toeflScore || profile.greScore) score += 10;
  return Math.min(100, score);
}

export async function getProfile(req: AuthenticatedRequest, res: Response) {
  try {
    const student = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        studentProfile: true,
        documents: {
          include: { docType: true }
        },
        achievements: {
          include: { achievement: true }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.json(student);
  } catch (error: any) {
    console.error('getProfile error:', error);
    return res.status(500).json({ error: 'Failed to load profile' });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const {
      name,
      phone,
      dateOfBirth,
      educationLevel,
      fieldOfStudy,
      gpa,
      toeflScore,
      ieltsScore,
      greScore,
      skills,
      achievements,
      preferredCountry,
      preferredUniversity,
      preferredDegree,
      fundingPreference
    } = req.body;

    if (name || phone || dateOfBirth) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          name: name || undefined,
          phone: phone || undefined,
          dateOfBirth: dateOfBirth || undefined
        }
      });
    }

    const currentProfile = await prisma.studentProfile.findUnique({ where: { userId } });
    const completionPercentage = computeProfileCompletion({
      educationLevel: educationLevel || currentProfile?.educationLevel,
      fieldOfStudy: fieldOfStudy || currentProfile?.fieldOfStudy,
      gpa: gpa !== undefined ? parseFloat(gpa) : currentProfile?.gpa,
      skills: skills || currentProfile?.skills,
      achievements: achievements || currentProfile?.achievements,
      preferredCountry: preferredCountry || currentProfile?.preferredCountry,
      ieltsScore: ieltsScore || currentProfile?.ieltsScore,
      toeflScore: toeflScore || currentProfile?.toeflScore,
      greScore: greScore || currentProfile?.greScore
    });

    const updated = await prisma.studentProfile.upsert({
      where: { userId },
      create: {
        userId,
        educationLevel: educationLevel || 'Undergraduate',
        fieldOfStudy: fieldOfStudy || 'Computer Science',
        gpa: parseFloat(gpa) || 3.5,
        toeflScore: toeflScore ? parseInt(toeflScore) : null,
        ieltsScore: ieltsScore ? parseFloat(ieltsScore) : null,
        greScore: greScore ? parseInt(greScore) : null,
        skills: skills || '',
        achievements: achievements || '',
        preferredCountry: preferredCountry || '',
        preferredUniversity: preferredUniversity || null,
        preferredDegree: preferredDegree || 'Masters',
        fundingPreference: fundingPreference || 'Full',
        completionPercentage
      },
      update: {
        educationLevel: educationLevel !== undefined ? educationLevel : undefined,
        fieldOfStudy: fieldOfStudy !== undefined ? fieldOfStudy : undefined,
        gpa: gpa !== undefined ? parseFloat(gpa) : undefined,
        toeflScore: toeflScore !== undefined ? (toeflScore ? parseInt(toeflScore) : null) : undefined,
        ieltsScore: ieltsScore !== undefined ? (ieltsScore ? parseFloat(ieltsScore) : null) : undefined,
        greScore: greScore !== undefined ? (greScore ? parseInt(greScore) : null) : undefined,
        skills: skills !== undefined ? skills : undefined,
        achievements: achievements !== undefined ? achievements : undefined,
        preferredCountry: preferredCountry !== undefined ? preferredCountry : undefined,
        preferredUniversity: preferredUniversity !== undefined ? preferredUniversity : undefined,
        preferredDegree: preferredDegree !== undefined ? preferredDegree : undefined,
        fundingPreference: fundingPreference !== undefined ? fundingPreference : undefined,
        completionPercentage
      }
    });

    await checkAndAwardAchievements(prisma, userId);

    return res.json({ message: 'Profile updated successfully', profile: updated });
  } catch (error: any) {
    console.error('updateProfile error:', error);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
}

export async function getMatches(req: AuthenticatedRequest, res: Response) {
  try {
    const student = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { studentProfile: true }
    });

    if (!student || !student.studentProfile) {
      return res.status(400).json({ error: 'Complete your profile first' });
    }

    const scholarships = await prisma.scholarship.findMany({
      include: {
        provider: true,
        university: {
          include: { country: true }
        }
      }
    });

    const matches = scholarships
      .map(sch => {
        const matchInfo = calculateMatchScore(student.studentProfile!, sch);
        const deadlineInfo = parseDeadline(sch.applicationDeadline);
        return {
          ...sch,
          matchInfo,
          deadlineInfo
        };
      })
      .sort((a, b) => b.matchInfo.score - a.matchInfo.score);

    return res.json({ matches });
  } catch (error: any) {
    console.error('getMatches error:', error);
    return res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
}

export async function getRoadmap(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const student = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        documents: { include: { docType: true } },
        applications: true
      }
    });

    const profile = student?.studentProfile;
    const docCodes = new Set(student?.documents.map((d: any) => d.docType.code) || []);
    const appsCount = student?.applications.length || 0;

    const roadmap = [
      {
        step: 1,
        title: 'Complete Academic Profile',
        description: 'Fill in your education history, CGPA, target degree, and field of study.',
        isCompleted: (profile?.completionPercentage || 0) >= 80,
        link: '/profile',
        badge: `${profile?.completionPercentage || 0}%`
      },
      {
        step: 2,
        title: 'Upload Official Transcripts',
        description: 'Store verified academic transcripts in your secure Document Vault.',
        isCompleted: docCodes.has('TRANSCRIPT'),
        link: '/documents'
      },
      {
        step: 3,
        title: 'Prepare Curriculum Vitae (CV)',
        description: 'Upload an updated academic resume highlighting research and projects.',
        isCompleted: docCodes.has('CV'),
        link: '/documents'
      },
      {
        step: 4,
        title: 'Record English Language Score (IELTS/TOEFL)',
        description: 'Add your test scores and upload scorecard verification.',
        isCompleted: !!(profile?.ieltsScore || profile?.toeflScore || docCodes.has('LANGUAGE_TEST')),
        link: '/profile'
      },
      {
        step: 5,
        title: 'Draft Statement of Purpose (SOP)',
        description: 'Write a persuasive personal statement for university review.',
        isCompleted: docCodes.has('SOP'),
        link: '/documents'
      },
      {
        step: 6,
        title: 'Obtain Letters of Recommendation (LOR)',
        description: 'Secure letters from academic professors or research advisors.',
        isCompleted: docCodes.has('LOR'),
        link: '/documents'
      },
      {
        step: 7,
        title: 'Submit First Application & Track Outcomes',
        description: 'Apply to verified scholarships with one-click document reuse.',
        isCompleted: appsCount > 0,
        link: '/scholarships',
        badge: `${appsCount} submitted`
      }
    ];

    const completedSteps = roadmap.filter(r => r.isCompleted).length;
    const roadmapProgress = Math.round((completedSteps / roadmap.length) * 100);

    return res.json({
      progress: roadmapProgress,
      completedSteps,
      totalSteps: roadmap.length,
      steps: roadmap
    });
  } catch (error: any) {
    console.error('getRoadmap error:', error);
    return res.status(500).json({ error: 'Failed to generate roadmap' });
  }
}

export async function getSavedScholarships(req: AuthenticatedRequest, res: Response) {
  try {
    const saved = await prisma.savedScholarship.findMany({
      where: { studentId: req.user!.id },
      include: {
        scholarship: {
          include: {
            provider: true,
            university: { include: { country: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const parsed = saved.map(s => ({
      ...s,
      scholarship: {
        ...s.scholarship,
        deadlineInfo: parseDeadline(s.scholarship.applicationDeadline)
      }
    }));

    return res.json(parsed);
  } catch (error: any) {
    console.error('getSavedScholarships error:', error);
    return res.status(500).json({ error: 'Failed to retrieve saved scholarships' });
  }
}

export async function toggleSaveScholarship(req: AuthenticatedRequest, res: Response) {
  try {
    const studentId = req.user!.id;
    const scholarshipId = req.params.scholarshipId as string;
    const { category = 'Favorites' } = req.body;

    const existing = await prisma.savedScholarship.findUnique({
      where: {
        studentId_scholarshipId: { studentId, scholarshipId }
      }
    });

    if (existing) {
      await prisma.savedScholarship.delete({
        where: { id: existing.id }
      });
      return res.json({ isSaved: false, message: 'Removed from bookmarks' });
    } else {
      await prisma.savedScholarship.create({
        data: {
          studentId,
          scholarshipId,
          category
        }
      });
      await checkAndAwardAchievements(prisma, studentId);
      return res.json({ isSaved: true, message: 'Saved to bookmarks' });
    }
  } catch (error: any) {
    console.error('toggleSaveScholarship error:', error);
    return res.status(500).json({ error: 'Failed to toggle bookmark' });
  }
}

export async function getAchievements(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const allAchievements = await prisma.achievement.findMany();
    const earned = await prisma.studentAchievement.findMany({
      where: { studentId: userId },
      include: { achievement: true }
    });

    const earnedIds = new Set(earned.map(e => e.achievementId));

    const result = allAchievements.map(ach => {
      const isEarned = earnedIds.has(ach.id);
      const record = earned.find(e => e.achievementId === ach.id);
      return {
        ...ach,
        isEarned,
        earnedAt: record?.earnedAt || null
      };
    });

    return res.json({
      total: allAchievements.length,
      earnedCount: earned.length,
      achievements: result
    });
  } catch (error: any) {
    console.error('getAchievements error:', error);
    return res.status(500).json({ error: 'Failed to fetch achievements' });
  }
}

export async function getDashboardSummary(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;

    const student = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        applications: {
          include: {
            scholarship: {
              include: {
                provider: true,
                university: { include: { country: true } }
              }
            }
          },
          orderBy: { updatedAt: 'desc' }
        },
        savedScholarships: {
          include: {
            scholarship: {
              include: {
                provider: true,
                university: { include: { country: true } }
              }
            }
          }
        },
        documents: {
          include: { docType: true }
        },
        achievements: {
          include: { achievement: true }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Process deadlines for active apps & saved
    const upcomingDeadlines = student.applications
      .map((app: any) => {
        const d = parseDeadline(app.scholarship.applicationDeadline);
        return {
          applicationId: app.id,
          scholarshipId: app.scholarship.id,
          title: app.scholarship.title,
          status: app.status,
          deadlineInfo: d
        };
      })
      .sort((a: any, b: any) => a.deadlineInfo.daysRemaining - b.deadlineInfo.daysRemaining);

    return res.json({
      user: {
        id: student.id,
        name: student.name,
        email: student.email,
        profile: student.studentProfile
      },
      stats: {
        totalApplications: student.applications.length,
        savedCount: student.savedScholarships.length,
        documentsCount: student.documents.length,
        achievementsCount: student.achievements.length
      },
      upcomingDeadlines,
      recentApplications: student.applications.map((app: any) => ({
        ...app,
        scholarship: {
          ...app.scholarship,
          deadlineInfo: parseDeadline(app.scholarship.applicationDeadline)
        }
      }))
    });
  } catch (error: any) {
    console.error('getDashboardSummary error:', error);
    return res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
}

export async function simulateMatch(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const student = await prisma.user.findUnique({
      where: { id: userId },
      include: { studentProfile: true }
    });

    if (!student || !student.studentProfile) {
      return res.status(400).json({ error: 'Complete your profile first before running simulations' });
    }

    const {
      currentGpa,
      currentIeltsScore,
      currentToeflScore,
      currentGreScore,
      currentFieldOfStudy,
      currentPreferredDegree,
      currentSkills,
      gpa,
      ieltsScore,
      toeflScore,
      greScore,
      fieldOfStudy,
      preferredDegree,
      preferredCountry,
      skills
    } = req.body;

    const scholarships = await prisma.scholarship.findMany({
      where: { approvalStatus: 'APPROVED' },
      include: {
        provider: true,
        university: {
          include: { country: true }
        }
      }
    });

    const result = runScholarshipSimulation(student.studentProfile, scholarships, {
      currentGpa: currentGpa !== undefined && currentGpa !== null ? parseFloat(currentGpa) : undefined,
      currentIeltsScore: currentIeltsScore !== undefined && currentIeltsScore !== null ? parseFloat(currentIeltsScore) : undefined,
      currentToeflScore: currentToeflScore !== undefined && currentToeflScore !== null ? parseInt(currentToeflScore) : undefined,
      currentGreScore: currentGreScore !== undefined && currentGreScore !== null ? parseInt(currentGreScore) : undefined,
      currentFieldOfStudy,
      currentPreferredDegree,
      currentSkills,
      gpa: gpa !== undefined && gpa !== null ? parseFloat(gpa) : undefined,
      ieltsScore: ieltsScore !== undefined && ieltsScore !== null ? parseFloat(ieltsScore) : undefined,
      toeflScore: toeflScore !== undefined && toeflScore !== null ? parseInt(toeflScore) : undefined,
      greScore: greScore !== undefined && greScore !== null ? parseInt(greScore) : undefined,
      fieldOfStudy,
      preferredDegree,
      preferredCountry,
      skills
    });

    return res.json(result);
  } catch (error: any) {
    console.error('simulateMatch error:', error);
    return res.status(500).json({ error: 'Failed to run simulation' });
  }
}

export async function saveGoals(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { targetGpa, targetIelts, targetToefl, targetGre } = req.body;

    const updated = await prisma.studentProfile.update({
      where: { userId },
      data: {
        targetGpa: targetGpa !== undefined && targetGpa !== null ? parseFloat(targetGpa) : null,
        targetIelts: targetIelts !== undefined && targetIelts !== null ? parseFloat(targetIelts) : null,
        targetToefl: targetToefl !== undefined && targetToefl !== null ? parseInt(targetToefl) : null,
        targetGre: targetGre !== undefined && targetGre !== null ? parseInt(targetGre) : null
      }
    });

    return res.json({ message: 'Target goals saved to profile successfully', profile: updated });
  } catch (error: any) {
    console.error('saveGoals error:', error);
    return res.status(500).json({ error: 'Failed to save target goals' });
  }
}

export async function getWorkloadPlan(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const student = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        applications: {
          include: {
            scholarship: {
              include: {
                provider: true,
                university: { include: { country: true } }
              }
            }
          }
        },
        savedScholarships: {
          include: {
            scholarship: {
              include: {
                provider: true,
                university: { include: { country: true } }
              }
            }
          }
        },
        documents: {
          include: { docType: true }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const uploadedDocCodes = (student.documents || [])
      .map((d: any) => d.docType?.code)
      .filter(Boolean);

    const customTasks = await prisma.plannerTask.findMany({
      where: { studentId: userId },
      orderBy: { dueDate: 'asc' }
    });

    const plan = buildWorkloadPlan(
      student.applications || [],
      student.savedScholarships || [],
      uploadedDocCodes,
      customTasks
    );

    return res.json(plan);
  } catch (error: any) {
    console.error('getWorkloadPlan error:', error);
    return res.status(500).json({ error: 'Failed to generate workload plan' });
  }
}

export async function createPlannerTask(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const { title, description, category, urgency, dueDate, actionUrl, actionText, scholarshipId } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const task = await prisma.plannerTask.create({
      data: {
        studentId: userId,
        scholarshipId: scholarshipId || null,
        title: title.trim(),
        description: description ? description.trim() : '',
        category: category || 'GENERAL',
        urgency: urgency || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        actionUrl: actionUrl || '/documents',
        actionText: actionText || 'Open Vault',
        isCustom: true,
        isCompleted: false
      }
    });

    return res.status(201).json({ message: 'Planner task created', task });
  } catch (error: any) {
    console.error('createPlannerTask error:', error);
    return res.status(500).json({ error: 'Failed to create task' });
  }
}

export async function togglePlannerTask(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const taskId = req.params.id as string;

    const task = await prisma.plannerTask.findUnique({
      where: { id: taskId }
    });

    if (!task || task.studentId !== userId) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const isCompleted = !task.isCompleted;
    const updated = await prisma.plannerTask.update({
      where: { id: taskId },
      data: {
        isCompleted,
        completedAt: isCompleted ? new Date() : null
      }
    });

    return res.json({ message: 'Task updated', task: updated });
  } catch (error: any) {
    console.error('togglePlannerTask error:', error);
    return res.status(500).json({ error: 'Failed to update task' });
  }
}

export async function deletePlannerTask(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const taskId = req.params.id as string;

    const task = await prisma.plannerTask.findUnique({
      where: { id: taskId }
    });

    if (!task || task.studentId !== userId) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await prisma.plannerTask.delete({
      where: { id: taskId }
    });

    return res.json({ message: 'Task removed' });
  } catch (error: any) {
    console.error('deletePlannerTask error:', error);
    return res.status(500).json({ error: 'Failed to delete task' });
  }
}
