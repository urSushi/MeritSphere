import { Router } from 'express';
import { register, login, getCurrentUser, loginAsDemo } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getCurrentUser);
router.post('/demo', loginAsDemo);

export default router;
