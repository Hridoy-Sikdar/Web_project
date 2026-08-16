import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getMetrics, getVolunteers } from '../controllers/adminController.js';

const router = Router();

router.get('/metrics', requireAuth, requireRole('ADMIN'), getMetrics);
router.get('/volunteers', requireAuth, requireRole('ADMIN'), getVolunteers);

export default router;
