import { Request, Response } from 'express';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { cache } from '../services/cacheService.js';

export async function getCountries(req: Request, res: Response) {
  try {
    const cached = cache.get<any>('meta:countries');
    if (cached) return res.json(cached);

    const countries = await prisma.country.findMany({
      include: {
        universities: {
          include: {
            _count: { select: { scholarships: true } }
          }
        }
      },
      orderBy: { name: 'asc' }
    });
    cache.set('meta:countries', countries, 60000);
    return res.json(countries);
  } catch (error: any) {
    console.error('getCountries error:', error);
    return res.status(500).json({ error: 'Failed to retrieve countries' });
  }
}

export async function getUniversities(req: Request, res: Response) {
  try {
    const cached = cache.get<any>('meta:universities');
    if (cached) return res.json(cached);

    const universities = await prisma.university.findMany({
      include: {
        country: true,
        _count: { select: { scholarships: true } }
      },
      orderBy: { worldRanking: 'asc' }
    });
    cache.set('meta:universities', universities, 60000);
    return res.json(universities);
  } catch (error: any) {
    console.error('getUniversities error:', error);
    return res.status(500).json({ error: 'Failed to retrieve universities' });
  }
}

export async function getDocumentTypes(req: Request, res: Response) {
  try {
    const docTypes = await prisma.documentType.findMany({
      orderBy: { isMandatory: 'desc' }
    });
    return res.json(docTypes);
  } catch (error: any) {
    console.error('getDocumentTypes error:', error);
    return res.status(500).json({ error: 'Failed to retrieve document types' });
  }
}

export async function getSuccessStories(req: Request, res: Response) {
  try {
    const cached = cache.get<any>('meta:stories');
    if (cached) return res.json(cached);

    const stories = await prisma.successStory.findMany({
      include: {
        student: { select: { name: true } },
        scholarship: { select: { title: true, amount: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    cache.set('meta:stories', stories, 60000);
    return res.json(stories);
  } catch (error: any) {
    console.error('getSuccessStories error:', error);
    return res.status(500).json({ error: 'Failed to retrieve success stories' });
  }
}

export async function getReviews(req: Request, res: Response) {
  try {
    const cached = cache.get<any>('meta:reviews');
    if (cached) return res.json(cached);

    let reviews = await prisma.review.findMany({
      where: { isFeatured: true },
      orderBy: { rating: 'desc' }
    });

    // Auto-seed initial reviews if none exist
    if (!reviews || reviews.length === 0) {
      const initialReviews = [
        {
          name: 'Sarah Jenkins',
          email: 'sarah.j@example.com',
          role: 'Chevening Scholar',
          rating: 5,
          comment: 'MeritSphere transformed my scholarship preparation. The eligibility checker saved me from submitting ineligible applications and the Document Vault kept my references perfectly organized.',
          affiliation: 'University of Oxford',
          isFeatured: true
        },
        {
          name: 'Rahim Chowdhury',
          email: 'rahim.c@example.com',
          role: 'DAAD Fellow',
          rating: 5,
          comment: 'The 7-stage roadmap and readiness score gave me the exact checklist I needed. I secured a fully funded scholarship in Germany with zero agent fees.',
          affiliation: 'Technical University of Munich',
          isFeatured: true
        },
        {
          name: 'Elena Rostova',
          email: 'elena.r@example.com',
          role: 'Master\'s Applicant',
          rating: 5,
          comment: 'Clean, professional UI with no clutter. The side-by-side comparison made selecting between European and Canadian universities crystal clear.',
          affiliation: 'University of Toronto',
          isFeatured: true
        }
      ];

      for (const item of initialReviews) {
        await prisma.review.create({ data: item });
      }

      reviews = await prisma.review.findMany({
        where: { isFeatured: true },
        orderBy: { rating: 'desc' }
      });
    }

    cache.set('meta:reviews', reviews, 30000);
    return res.json(reviews);
  } catch (error: any) {
    console.error('getReviews error:', error);
    return res.status(500).json({ error: 'Failed to retrieve reviews' });
  }
}

export async function createReview(req: Request, res: Response) {
  try {
    const { name, email, role, rating, comment, affiliation } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ error: 'Review comment is required' });
    }

    const numRating = Number(rating) || 5;
    if (numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5 stars' });
    }

    const review = await prisma.review.create({
      data: {
        name: name.trim(),
        email: email ? email.trim() : '',
        role: role ? role.trim() : 'Student Scholar',
        rating: Math.min(5, Math.max(1, Math.round(numRating))),
        comment: comment.trim(),
        affiliation: affiliation && affiliation.trim() ? affiliation.trim() : 'Global Scholar',
        isFeatured: true
      }
    });

    cache.delete('meta:reviews');
    return res.status(201).json(review);
  } catch (error: any) {
    console.error('createReview error:', error);
    return res.status(500).json({ error: 'Failed to submit review' });
  }
}

export async function getNotifications(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(notifications);
  } catch (error: any) {
    console.error('getNotifications error:', error);
    return res.status(500).json({ error: 'Failed to fetch notifications' });
  }
}

export async function markNotificationRead(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const id = req.params.id as string;
    await prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true }
    });
    return res.json({ success: true });
  } catch (error: any) {
    console.error('markNotificationRead error:', error);
    return res.status(500).json({ error: 'Failed to update notification' });
  }
}

export async function markAllNotificationsRead(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    await prisma.notification.updateMany({
      where: { userId },
      data: { isRead: true }
    });
    return res.json({ success: true });
  } catch (error: any) {
    console.error('markAllNotificationsRead error:', error);
    return res.status(500).json({ error: 'Failed to mark all read' });
  }
}
