import { Router } from 'express';
import {
  getCountries,
  getUniversities,
  getDocumentTypes,
  getSuccessStories,
  getReviews,
  createReview,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from '../controllers/metaController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/countries', getCountries);
router.get('/universities', getUniversities);
router.get('/document-types', getDocumentTypes);
router.get('/stories', getSuccessStories);
router.get('/reviews', getReviews);
router.post('/reviews', createReview);

router.get('/notifications', authMiddleware, getNotifications);
router.patch('/notifications/:id/read', authMiddleware, markNotificationRead);
router.patch('/notifications/read-all', authMiddleware, markAllNotificationsRead);

export default router;
