import { Router } from 'express';
import {
  getScholarships,
  getScholarshipById,
  getUniversityScholarshipOffers,
  compareScholarships,
  reportScholarship
} from '../controllers/scholarshipController.js';
import { optionalAuthMiddleware, authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthMiddleware, getScholarships);
router.get('/university-offers', getUniversityScholarshipOffers);
router.post('/compare', compareScholarships);
router.get('/:id', optionalAuthMiddleware, getScholarshipById);
router.post('/:id/report', optionalAuthMiddleware, reportScholarship);

export default router;
