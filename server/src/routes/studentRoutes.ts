import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  getMatches,
  getRoadmap,
  getSavedScholarships,
  toggleSaveScholarship,
  getAchievements,
  getDashboardSummary
} from '../controllers/studentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('STUDENT', 'ADMIN'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/matches', getMatches);
router.get('/roadmap', getRoadmap);
router.get('/saved', getSavedScholarships);
router.post('/saved/:scholarshipId', toggleSaveScholarship);
router.get('/achievements', getAchievements);
router.get('/dashboard', getDashboardSummary);

export default router;
