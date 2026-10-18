import { Router } from 'express';
import {
  getAnalytics,
  getUsers,
  verifyProvider,
  verifyScholarship,
  getAuditLogs
} from '../controllers/adminController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('ADMIN'));

router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.patch('/verify-provider/:id', verifyProvider);
router.patch('/verify-scholarship/:id', verifyScholarship);
router.get('/audit-logs', getAuditLogs);

export default router;
