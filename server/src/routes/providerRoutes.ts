import { Router } from 'express';
import {
  getProviderDashboard,
  getProviderScholarships,
  createScholarship,
  updateScholarship,
  deleteScholarship,
  getProviderApplicants,
  getProviderMonthlyReport
} from '../controllers/providerController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('PROVIDER', 'ADMIN'));

router.get('/dashboard', getProviderDashboard);
router.get('/scholarships', getProviderScholarships);
router.post('/scholarships', createScholarship);
router.put('/scholarships/:id', updateScholarship);
router.delete('/scholarships/:id', deleteScholarship);
router.get('/applicants', getProviderApplicants);
router.get('/monthly-report', getProviderMonthlyReport);

export default router;
