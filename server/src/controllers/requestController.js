import crypto from 'crypto';
import { one, all, run, tx } from '../db/db.js';
import { ok, err } from '../utils/response.js';

export function listRequests(req, res, next) {
  try {
    const user = req.user;

    if (user.role === 'VOLUNTEER') {
      return err('Forbidden', 403);
    }

    let sql, params;
    if (user.role === 'REQUESTER') {
      sql = 'SELECT * FROM relief_requests WHERE requester_id = ? ORDER BY created_at DESC';
      params = [user.id];
    } else {
      sql = 'SELECT * FROM relief_requests WHERE 1=1';
      params = [];
      if (req.query.status) {
        sql += ' AND status = ?';
        params.push(req.query.status);
      }
      if (req.query.urgency) {
        sql += ' AND urgency = ?';
        params.push(req.query.urgency);
      }
      sql += ' ORDER BY created_at DESC';
    }

    const requests = all(sql, params);
    res.json(ok(requests));
  } catch (error) {
    next(error);
  }
}

export function createRequest(req, res, next) {
  try {
    const { need_type, description, location, contact_name, contact_phone } = req.body;
    let { urgency } = req.body;

    if (!need_type || !description || !location || !urgency) {
      return err('Missing fields: need_type, description, location, urgency are required', 400);
    }

    urgency = urgency.toUpperCase();
    if (!['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(urgency)) {
      return err('Invalid urgency value', 400);
    }

    const id = crypto.randomUUID();

    tx(() => {
      run(
        'INSERT INTO relief_requests (id, requester_id, need_type, description, location, urgency, contact_name, contact_phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [id, req.user.id, need_type, description, location, urgency, contact_name || null, contact_phone || null]
      );
      run(
        'INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [crypto.randomUUID(), id, req.user.id, 'CREATED', null, 'PENDING', 'Request submitted']
      );
    });

    const request = one('SELECT * FROM relief_requests WHERE id = ?', [id]);
    res.status(201).json(ok(request));
  } catch (error) {
    next(error);
  }
}

export function getRequest(req, res, next) {
  try {
    const { id } = req.params;
    const user = req.user;

    const request = one(
      `SELECT r.*, u.name as requester_name
       FROM relief_requests r
       JOIN users u ON r.requester_id = u.id
       WHERE r.id = ?`,
      [id]
    );

    if (!request) return err('Request not found', 404);

    if (user.role === 'REQUESTER' && request.requester_id !== user.id) {
      return err('Forbidden', 403);
    }

    if (user.role === 'VOLUNTEER') {
      const assignment = one(
        "SELECT id FROM task_assignments WHERE request_id = ? AND volunteer_id = ? AND status = 'ACTIVE'",
        [id, user.id]
      );
      if (!assignment) return err('Forbidden', 403);
    }

    const activeAssignment = one(
      `SELECT ta.*, u.name as volunteer_name
       FROM task_assignments ta
       JOIN users u ON ta.volunteer_id = u.id
       WHERE ta.request_id = ? AND ta.status = 'ACTIVE'`,
      [id]
    );

    const allocations = all(
      `SELECT ra.*, res.name as resource_name
       FROM resource_allocations ra
       JOIN resources res ON ra.resource_id = res.id
       WHERE ra.request_id = ?`,
      [id]
    );

    const auditLogs = all(
      `SELECT l.*, u.name as actor_name
       FROM request_audit_logs l
       JOIN users u ON l.actor_id = u.id
       WHERE l.request_id = ?
       ORDER BY l.created_at ASC`,
      [id]
    );

    res.json(ok({ ...request, activeAssignment: activeAssignment || null, allocations, auditLogs }));
  } catch (error) {
    next(error);
  }
}

const TRANSITIONS = {
  PENDING: {
    VERIFIED: ['ADMIN'],
    CANCELLED: ['ADMIN', 'REQUESTER'],
  },
  VERIFIED: {
    CANCELLED: ['ADMIN'],
  },
  IN_PROGRESS: {
    COMPLETED: ['ADMIN', 'VOLUNTEER'],
    CANCELLED: ['ADMIN'],
  },
};

export function patchStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status: newStatus, note } = req.body;
    const user = req.user;

    if (!newStatus) return err('Missing status field', 400);

    const request = one('SELECT * FROM relief_requests WHERE id = ?', [id]);
    if (!request) return err('Request not found', 404);

    const currentStatus = request.status;
    const allowed = TRANSITIONS[currentStatus];

    if (!allowed || !allowed[newStatus]) {
      return err(`Cannot transition from ${currentStatus} to ${newStatus}`, 409);
    }

    const allowedRoles = allowed[newStatus];
    if (!allowedRoles.includes(user.role)) {
      return err('Forbidden', 403);
    }

    if (user.role === 'VOLUNTEER' && newStatus === 'COMPLETED') {
      const assignment = one(
        "SELECT id FROM task_assignments WHERE request_id = ? AND volunteer_id = ? AND status = 'ACTIVE'",
        [id, user.id]
      );
      if (!assignment) return err('You are not the assigned volunteer', 403);
    }

    if (user.role === 'REQUESTER' && newStatus === 'CANCELLED') {
      if (request.requester_id !== user.id) return err('Forbidden', 403);
    }

    tx(() => {
      run('UPDATE relief_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newStatus, id]);
      run(
        'INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [crypto.randomUUID(), id, user.id, newStatus, currentStatus, newStatus, note || null]
      );
    });

    const updated = one('SELECT * FROM relief_requests WHERE id = ?', [id]);
    res.json(ok(updated));
  } catch (error) {
    next(error);
  }
}
