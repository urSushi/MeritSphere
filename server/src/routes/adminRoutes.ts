import { Router } from 'express';
import {
  getAnalytics,
  getUsers,
  verifyProvider,
  verifyScholarship,
  getAuditLogs,
  getAllScholarships,
  approveScholarship,
  declineScholarship,
  deleteScholarship,
  getAllApplications,
  getAdminMonthlyReport
} from '../controllers/adminController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('ADMIN'));

router.get('/analytics', getAnalytics);
router.get('/monthly-report', getAdminMonthlyReport);
router.get('/users', getUsers);
router.patch('/verify-provider/:id', verifyProvider);
router.patch('/verify-scholarship/:id', verifyScholarship);
router.get('/audit-logs', getAuditLogs);

// Scholarship Governance & Approval Routes
router.get('/scholarships', getAllScholarships);
router.patch('/scholarships/:id/approve', approveScholarship);
router.patch('/scholarships/:id/decline', declineScholarship);
router.delete('/scholarships/:id', deleteScholarship);

// Student Applications Oversight Route
router.get('/applications', getAllApplications);

export default router;
