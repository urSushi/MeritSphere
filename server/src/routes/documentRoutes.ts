import { Router } from 'express';
import { getDocuments, uploadDocument, deleteDocument } from '../controllers/documentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getDocuments);
router.post('/upload', uploadDocument);
router.delete('/:id', deleteDocument);

export default router;
