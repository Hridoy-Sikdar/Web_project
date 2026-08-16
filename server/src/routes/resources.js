import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listResources, createResource, updateResource, allocateResource } from '../controllers/resourceController.js';

const router = Router();

router.get('/', requireAuth, requireRole('ADMIN'), listResources);
router.post('/', requireAuth, requireRole('ADMIN'), createResource);
router.patch('/:id', requireAuth, requireRole('ADMIN'), updateResource);
router.post('/allocate', requireAuth, requireRole('ADMIN'), allocateResource);

export default router;
