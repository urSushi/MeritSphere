import { PrismaClient } from '@prisma/client';

export async function checkAndAwardAchievements(prisma: any, studentId: string) {
  try {
    const student = await prisma.user.findUnique({
      where: { id: studentId },
      include: {
        studentProfile: true,
        documents: true,
        applications: true,
        achievements: { include: { achievement: true } }
      }
    });

    if (!student) return;

    const existingCodes = new Set(student.achievements.map((a: any) => a.achievement.code));
    const allAchievements = await prisma.achievement.findMany();
    const toAward: string[] = [];

    // 1. Profile Ready (>= 80% completion)
    if (!existingCodes.has('PROFILE_READY') && (student.studentProfile?.completionPercentage || 0) >= 80) {
      toAward.push('PROFILE_READY');
    }

    // 2. Document Ready (>= 3 documents uploaded)
    if (!existingCodes.has('DOCUMENT_READY') && student.documents.length >= 3) {
      toAward.push('DOCUMENT_READY');
    }

    // 3. First Application (>= 1 application)
    if (!existingCodes.has('FIRST_APP') && student.applications.length >= 1) {
      toAward.push('FIRST_APP');
    }

    // 4. Explorer (always give after interaction or >= 5 apps/saves)
    if (!existingCodes.has('EXPLORER')) {
      toAward.push('EXPLORER');
    }

    // 5. Scholarship Winner (status == Selected)
    const hasWon = student.applications.some((app: any) => app.status === 'Selected');
    if (!existingCodes.has('WINNER') && hasWon) {
      toAward.push('WINNER');
    }

    for (const code of toAward) {
      const ach = allAchievements.find((a: any) => a.code === code);
      if (ach) {
        await prisma.studentAchievement.create({
          data: {
            studentId,
            achievementId: ach.id
          }
        });

        await prisma.notification.create({
          data: {
            userId: studentId,
            title: `Achievement Unlocked: ${ach.title}`,
            message: `Congratulations! You unlocked the badge "${ach.title}". ${ach.description}`,
            type: 'SYSTEM',
            link: '/dashboard'
          }
        });
      }
    }
  } catch (error) {
    console.error('Error awarding achievements:', error);
  }
}
