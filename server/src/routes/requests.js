import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listRequests, createRequest, getRequest, patchStatus } from '../controllers/requestController.js';

const router = Router();

router.get('/', requireAuth, listRequests);
router.post('/', requireAuth, requireRole('REQUESTER'), createRequest);
router.get('/:id', requireAuth, getRequest);
router.patch('/:id/status', requireAuth, patchStatus);

export default router;
