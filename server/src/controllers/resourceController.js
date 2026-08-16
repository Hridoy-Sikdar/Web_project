import crypto from 'crypto';
import { one, all, run, tx } from '../db/db.js';
import { ok, err } from '../utils/response.js';

export function listResources(req, res, next) {
  try {
    const resources = all('SELECT * FROM resources ORDER BY name');
    res.json(ok(resources));
  } catch (error) {
    next(error);
  }
}

export function createResource(req, res, next) {
  try {
    const { name, category, quantity, unit, low_stock_threshold } = req.body;

    if (!name || !category || quantity === undefined || !unit) {
      return err('Missing fields: name, category, quantity, unit are required', 400);
    }

    const validCategories = ['FOOD', 'MEDICINE', 'SHELTER', 'RESCUE', 'OTHER'];
    if (!validCategories.includes(category)) {
      return err('Invalid category', 400);
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 0) return err('Quantity must be a non-negative integer', 400);

    const threshold = low_stock_threshold !== undefined ? parseInt(low_stock_threshold, 10) : 10;
    if (isNaN(threshold) || threshold < 0) return err('Low stock threshold must be a non-negative integer', 400);

    const id = crypto.randomUUID();
    run(
      'INSERT INTO resources (id, name, category, quantity, unit, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, category, qty, unit, threshold]
    );

    const resource = one('SELECT * FROM resources WHERE id = ?', [id]);
    res.status(201).json(ok(resource));
  } catch (error) {
    next(error);
  }
}

export function updateResource(req, res, next) {
  try {
    const { id } = req.params;
    const { quantity, low_stock_threshold } = req.body;

    const existing = one('SELECT * FROM resources WHERE id = ?', [id]);
    if (!existing) return err('Resource not found', 404);

    if (quantity !== undefined) {
      const qty = parseInt(quantity, 10);
      if (isNaN(qty) || qty < 0) return err('Quantity must be a non-negative integer', 400);
      run('UPDATE resources SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [qty, id]);
    }

    if (low_stock_threshold !== undefined) {
      const threshold = parseInt(low_stock_threshold, 10);
      if (isNaN(threshold) || threshold < 0) return err('Low stock threshold must be a non-negative integer', 400);
      run('UPDATE resources SET low_stock_threshold = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [threshold, id]);
    }

    const updated = one('SELECT * FROM resources WHERE id = ?', [id]);
    res.json(ok(updated));
  } catch (error) {
    next(error);
  }
}

export function allocateResource(req, res, next) {
  try {
    const { resource_id, request_id, quantity } = req.body;

    if (!resource_id || !request_id || !quantity) {
      return err('Missing fields: resource_id, request_id, quantity are required', 400);
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) return err('Quantity must be a positive integer', 400);

    tx(() => {
      const resource = one('SELECT * FROM resources WHERE id = ?', [resource_id]);
      if (!resource) throw Object.assign(new Error('Resource not found'), { statusCode: 404 });

      const request = one('SELECT * FROM relief_requests WHERE id = ?', [request_id]);
      if (!request) throw Object.assign(new Error('Request not found'), { statusCode: 404 });

      if (qty > resource.quantity) {
        throw Object.assign(
          new Error(`Insufficient stock: have ${resource.quantity}, need ${qty}`),
          { statusCode: 409 }
        );
      }

      run(
        'UPDATE resources SET quantity = quantity - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [qty, resource_id]
      );

      const allocationId = crypto.randomUUID();
      run(
        'INSERT INTO resource_allocations (id, resource_id, request_id, quantity, allocated_by) VALUES (?, ?, ?, ?, ?)',
        [allocationId, resource_id, request_id, qty, req.user.id]
      );

      run(
        'INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [crypto.randomUUID(), request_id, req.user.id, 'ALLOCATED', request.status, request.status, `Allocated ${qty} of ${resource.name}`]
      );
    });

    res.json(ok({ message: 'Resources allocated' }));
  } catch (error) {
    next(error);
  }
}
