import { PrismaClient } from '@prisma/client';

export async function logActivity(
  prisma: any,
  userId: string | null,
  action: string,
  entity: string,
  details: string,
  entityId?: string | null,
  ipAddress?: string | null
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId: entityId || null,
        details,
        ipAddress: ipAddress || '127.0.0.1'
      }
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
