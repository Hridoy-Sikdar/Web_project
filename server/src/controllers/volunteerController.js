import crypto from 'crypto';
import { one, all, run, tx } from '../db/db.js';
import { ok, err } from '../utils/response.js';

export function listTasks(req, res, next) {
  try {
    const user = req.user;
    const { urgency, location, mine } = req.query;

    if (mine === 'true') {
      const tasks = all(
        `SELECT r.*, ta.id as assignment_id, ta.status as assignment_status, ta.assigned_at
         FROM task_assignments ta
         JOIN relief_requests r ON ta.request_id = r.id
         WHERE ta.volunteer_id = ? AND ta.status = 'ACTIVE'
         ORDER BY CASE r.urgency WHEN 'CRITICAL' THEN 0 WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 WHEN 'LOW' THEN 3 END, r.created_at DESC`,
        [user.id]
      );
      return res.json(ok(tasks));
    }

    let sql = `SELECT r.* FROM relief_requests r
               WHERE r.status = 'VERIFIED'
               AND NOT EXISTS (SELECT 1 FROM task_assignments ta WHERE ta.request_id = r.id AND ta.status = 'ACTIVE')`;
    let params = [];

    if (urgency) {
      sql += ' AND r.urgency = ?';
      params.push(urgency);
    }
    if (location) {
      sql += ' AND r.location LIKE ?';
      params.push(`%${location}%`);
    }

    sql += ' ORDER BY CASE r.urgency WHEN \'CRITICAL\' THEN 0 WHEN \'HIGH\' THEN 1 WHEN \'MEDIUM\' THEN 2 WHEN \'LOW\' THEN 3 END, r.created_at DESC';
    const tasks = all(sql, params);
    res.json(ok(tasks));
  } catch (error) {
    next(error);
  }
}

export function acceptTask(req, res, next) {
  try {
    const { id } = req.params;
    const user = req.user;

    if (user.availability === 'UNAVAILABLE') {
      return err('Cannot accept tasks while unavailable', 403);
    }

    const request = one('SELECT * FROM relief_requests WHERE id = ?', [id]);
    if (!request) return err('Request not found', 404);
    if (request.status !== 'VERIFIED') return err('Request is not available for acceptance', 409);

    const existing = one("SELECT id FROM task_assignments WHERE request_id = ? AND status = 'ACTIVE'", [id]);
    if (existing) return err('Task already has an active assignment', 409);

    const assignmentId = crypto.randomUUID();

    tx(() => {
      run(
        'INSERT INTO task_assignments (id, request_id, volunteer_id, status) VALUES (?, ?, ?, ?)',
        [assignmentId, id, user.id, 'ACTIVE']
      );
      run(
        "UPDATE relief_requests SET status = 'IN_PROGRESS', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [id]
      );
      run(
        'INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [crypto.randomUUID(), id, user.id, 'ASSIGNED', 'VERIFIED', 'IN_PROGRESS', 'Task accepted by volunteer']
      );
    });

    const updated = one('SELECT * FROM relief_requests WHERE id = ?', [id]);
    res.json(ok({ assignmentId, request: updated }));
  } catch (error) {
    next(error);
  }
}

export function completeTask(req, res, next) {
  try {
    const { id } = req.params;
    const user = req.user;

    const request = one('SELECT * FROM relief_requests WHERE id = ?', [id]);
    if (!request) return err('Request not found', 404);
    if (request.status !== 'IN_PROGRESS') return err('Request is not in progress', 409);

    const assignment = one(
      "SELECT * FROM task_assignments WHERE request_id = ? AND status = 'ACTIVE'",
      [id]
    );
    if (!assignment) return err('No active assignment found', 404);

    if (user.role !== 'ADMIN' && assignment.volunteer_id !== user.id) {
      return err('You are not the assigned volunteer', 403);
    }

    tx(() => {
      run(
        "UPDATE task_assignments SET status = 'COMPLETED', completed_at = CURRENT_TIMESTAMP WHERE id = ?",
        [assignment.id]
      );
      run(
        "UPDATE relief_requests SET status = 'COMPLETED', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [id]
      );
      run(
        'INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [crypto.randomUUID(), id, user.id, 'COMPLETED', 'IN_PROGRESS', 'COMPLETED', 'Task completed']
      );
    });

    const updated = one('SELECT * FROM relief_requests WHERE id = ?', [id]);
    res.json(ok(updated));
  } catch (error) {
    next(error);
  }
}

export function updateAvailability(req, res, next) {
  try {
    const { availability } = req.body;
    if (!availability) return err('Missing availability field', 400);

    const valid = ['AVAILABLE', 'UNAVAILABLE', 'BUSY'];
    if (!valid.includes(availability)) return err('Invalid availability value', 400);

    run('UPDATE users SET availability = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [availability, req.user.id]);

    const updated = one('SELECT id, name, email, role, availability, location FROM users WHERE id = ?', [req.user.id]);
    res.json(ok(updated));
  } catch (error) {
    next(error);
  }
}
