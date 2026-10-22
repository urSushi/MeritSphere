import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  getMatches,
  getRoadmap,
  getSavedScholarships,
  toggleSaveScholarship,
  getAchievements,
  getDashboardSummary,
  simulateMatch,
  saveGoals,
  getWorkloadPlan,
  createPlannerTask,
  togglePlannerTask,
  deletePlannerTask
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

// Feature 1: Scholarship Match Simulator
router.post('/simulate-match', simulateMatch);
router.post('/save-goals', saveGoals);

// Feature 2: Smart Application Workload Planner
router.get('/workload-plan', getWorkloadPlan);
router.post('/planner-tasks', createPlannerTask);
router.patch('/planner-tasks/:id/toggle', togglePlannerTask);
router.delete('/planner-tasks/:id', deletePlannerTask);

export default router;
