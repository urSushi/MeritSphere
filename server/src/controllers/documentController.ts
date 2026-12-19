import { Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { checkAndAwardAchievements } from '../services/achievementService.js';
import { logActivity } from '../services/auditService.js';

export async function getDocuments(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const documents = await prisma.document.findMany({
      where: { userId },
      include: {
        docType: true,
        applicationLinks: {
          include: {
            application: {
              include: { scholarship: true }
            }
          }
        }
      },
      orderBy: { uploadDate: 'desc' }
    });

    const now = new Date();
    const enriched = documents.map(doc => {
      let isExpired = false;
      let daysToExpiry = null;
      if (doc.expiryDate) {
        const expDate = new Date(doc.expiryDate);
        const diff = expDate.getTime() - now.getTime();
        daysToExpiry = Math.ceil(diff / (1000 * 60 * 60 * 24));
        isExpired = diff < 0;
      }
      return {
        ...doc,
        isExpired,
        daysToExpiry,
        usedInApplicationsCount: doc.applicationLinks ? doc.applicationLinks.length : 0
      };
    });

    return res.json(enriched);
  } catch (error: any) {
    console.error('getDocuments error:', error);
    return res.status(500).json({ error: 'Failed to fetch documents' });
  }
}

export async function uploadDocument(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const file = (req as any).file;
    const { docTypeId, title, expiryDate } = req.body;
    let { fileName, fileSize } = req.body;

    if (!docTypeId || !title) {
      return res.status(400).json({ error: 'Document type and title are required' });
    }

    const docType = await prisma.documentType.findUnique({
      where: { id: docTypeId }
    });
    if (!docType) {
      return res.status(404).json({ error: 'Invalid document type' });
    }

    let filePath = '';
    if (file) {
      fileName = file.originalname;
      fileSize = file.size;
      filePath = `/uploads/documents/${file.filename}`;
    } else {
      const safeFileName = fileName || `${docType.code.toLowerCase()}_${Date.now()}.pdf`;
      const safeFileSize = parseInt(fileSize) || 450000;
      filePath = `/uploads/documents/${safeFileName}`;
      fileName = safeFileName;
      fileSize = safeFileSize;
    }

    const document = await prisma.document.create({
      data: {
        userId,
        docTypeId,
        title,
        fileName,
        filePath,
        fileSize,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        isVerified: true
      },
      include: { docType: true }
    });

    await checkAndAwardAchievements(prisma, userId);
    await logActivity(
      prisma,
      userId,
      'DOCUMENT_UPLOAD',
      'DOCUMENT',
      `Uploaded ${docType.name}: ${title}`,
      document.id
    );

    return res.status(201).json({
      message: 'Document uploaded successfully to vault',
      document
    });
  } catch (error: any) {
    console.error('uploadDocument error:', error);
    return res.status(500).json({ error: 'Failed to upload document' });
  }
}

export async function deleteDocument(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;

    const doc = await prisma.document.findFirst({
      where: { id, userId }
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    await prisma.document.delete({ where: { id } });
    await logActivity(prisma, userId, 'DOCUMENT_DELETE', 'DOCUMENT', `Deleted document ${doc.title}`, id);

    return res.json({ message: 'Document deleted successfully' });
  } catch (error: any) {
    console.error('deleteDocument error:', error);
    return res.status(500).json({ error: 'Failed to delete document' });
  }
}
