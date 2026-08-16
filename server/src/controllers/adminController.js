import { one, all } from '../db/db.js';
import { ok, err } from '../utils/response.js';

export function getMetrics(req, res, next) {
  try {
    const statusCounts = all(
      'SELECT status, COUNT(*) as count FROM relief_requests GROUP BY status'
    );

    const totalRequests = statusCounts.reduce((sum, r) => sum + r.count, 0);

    const pending = statusCounts.find(r => r.status === 'PENDING');
    const verified = statusCounts.find(r => r.status === 'VERIFIED');
    const inProgress = statusCounts.find(r => r.status === 'IN_PROGRESS');
    const completed = statusCounts.find(r => r.status === 'COMPLETED');

    const activeVolunteers = one(
      "SELECT COUNT(*) as count FROM users WHERE role = 'VOLUNTEER' AND availability = 'AVAILABLE'"
    );

    const totalVolunteers = one(
      "SELECT COUNT(*) as count FROM users WHERE role = 'VOLUNTEER'"
    );

    const lowStockCount = one(
      'SELECT COUNT(*) as count FROM resources WHERE quantity <= low_stock_threshold'
    );

    const recentAuditLogs = all(
      `SELECT l.*, u.name as actor_name
       FROM request_audit_logs l
       JOIN users u ON l.actor_id = u.id
       ORDER BY l.created_at DESC LIMIT 10`
    );

    res.json(ok({
      totalRequests,
      pending: pending ? pending.count : 0,
      verified: verified ? verified.count : 0,
      inProgress: inProgress ? inProgress.count : 0,
      completed: completed ? completed.count : 0,
      activeVolunteers: activeVolunteers.count,
      totalVolunteers: totalVolunteers.count,
      lowStockCount: lowStockCount.count,
      recentAuditLogs,
    }));
  } catch (error) {
    next(error);
  }
}

export function getVolunteers(req, res, next) {
  try {
    const volunteers = all(
      `SELECT u.id, u.name, u.email, u.availability as status, u.location,
        (SELECT COUNT(*) FROM task_assignments ta WHERE ta.volunteer_id = u.id AND ta.status = 'ACTIVE') as active_tasks
       FROM users u
       WHERE u.role = 'VOLUNTEER'
       ORDER BY u.name`
    );

    const result = volunteers.map(v => ({
      ...v,
      skills: [],
    }));

    res.json(ok(result));
  } catch (error) {
    next(error);
  }
}
