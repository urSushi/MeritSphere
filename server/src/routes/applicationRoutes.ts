import { Router } from 'express';
import {
  getStudentApplications,
  submitOrSaveApplication,
  updateApplicationStatus
} from '../controllers/applicationController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getStudentApplications);
router.post('/', submitOrSaveApplication);
router.patch('/:id/status', updateApplicationStatus);

export default router;
