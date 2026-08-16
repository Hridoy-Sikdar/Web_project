import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listTasks, acceptTask, completeTask, updateAvailability } from '../controllers/volunteerController.js';

const router = Router();

router.get('/tasks', requireAuth, requireRole('VOLUNTEER'), listTasks);
router.post('/tasks/:id/accept', requireAuth, requireRole('VOLUNTEER'), acceptTask);
router.post('/tasks/:id/complete', requireAuth, requireRole('VOLUNTEER', 'ADMIN'), completeTask);
router.patch('/availability', requireAuth, requireRole('VOLUNTEER'), updateAvailability);

export default router;
