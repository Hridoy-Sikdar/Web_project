import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb, exec, run, tx, closeDb } from '../server/src/db/db.js';
import { hashPassword } from '../server/src/utils/password.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function setup() {
  await initDb();

  const schemaPath = path.resolve(__dirname, '../server/db/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  exec('PRAGMA foreign_keys = OFF;');
  exec(schema);
  exec('PRAGMA foreign_keys = ON;');
  console.log('Schema created');

  const passwordHash = hashPassword('AidSync@2026');

  tx(() => {
    const adminId = crypto.randomUUID();
    const volunteerId = crypto.randomUUID();
    const volunteer2Id = crypto.randomUUID();
    const volunteer3Id = crypto.randomUUID();
    const requesterId = crypto.randomUUID();
    const requester2Id = crypto.randomUUID();

    run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [adminId, 'Emergency Ops Admin', 'admin@aidsync.local', passwordHash, 'ADMIN']);
    run('INSERT INTO users (id, name, email, password_hash, role, availability) VALUES (?, ?, ?, ?, ?, ?)',
      [volunteerId, 'Tanvir Ahmed', 'volunteer@aidsync.local', passwordHash, 'VOLUNTEER', 'AVAILABLE']);
    run('INSERT INTO users (id, name, email, password_hash, role, availability) VALUES (?, ?, ?, ?, ?, ?)',
      [volunteer2Id, 'Nusrat Jahan', 'volunteer2@aidsync.local', passwordHash, 'VOLUNTEER', 'AVAILABLE']);
    run('INSERT INTO users (id, name, email, password_hash, role, availability) VALUES (?, ?, ?, ?, ?, ?)',
      [volunteer3Id, 'Rahat Hossain', 'volunteer3@aidsync.local', passwordHash, 'VOLUNTEER', 'BUSY']);
    run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [requesterId, 'Anisur Rahman', 'requester@aidsync.local', passwordHash, 'REQUESTER']);
    run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [requester2Id, 'Farhana Yasmin', 'requester2@aidsync.local', passwordHash, 'REQUESTER']);

    const res1Id = crypto.randomUUID();
    const res2Id = crypto.randomUUID();
    const res3Id = crypto.randomUUID();
    const res4Id = crypto.randomUUID();

    run('INSERT INTO resources (id, name, category, quantity, unit, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?)',
      [res1Id, 'Bottled Water', 'FOOD', 500, 'bottles', 50]);
    run('INSERT INTO resources (id, name, category, quantity, unit, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?)',
      [res2Id, 'First Aid Kits', 'MEDICINE', 30, 'kits', 10]);
    run('INSERT INTO resources (id, name, category, quantity, unit, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?)',
      [res3Id, 'Emergency Blankets', 'SHELTER', 100, 'units', 20]);
    run('INSERT INTO resources (id, name, category, quantity, unit, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?)',
      [res4Id, 'Sandbags', 'RESCUE', 200, 'units', 30]);

    const req1Id = crypto.randomUUID();
    run('INSERT INTO relief_requests (id, requester_id, need_type, description, location, urgency, status, contact_name, contact_phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req1Id, requesterId, 'Food & Water', 'Family of 4 needs emergency food supplies after flood in Feni', 'Feni Sadar', 'HIGH', 'IN_PROGRESS', 'Anisur Rahman', '+880 1712-345678']);

    const req2Id = crypto.randomUUID();
    run('INSERT INTO relief_requests (id, requester_id, need_type, description, location, urgency, status, contact_name, contact_phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req2Id, requester2Id, 'Medical Supplies', 'Elderly person needs urgent insulin delivery in Sylhet', 'Sylhet Sadar', 'CRITICAL', 'PENDING', 'Farhana Yasmin', '+880 1819-876543']);

    const taskId = crypto.randomUUID();
    run('INSERT INTO task_assignments (id, request_id, volunteer_id, status) VALUES (?, ?, ?, ?)',
      [taskId, req1Id, volunteerId, 'ACTIVE']);

    run('INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [crypto.randomUUID(), req1Id, requesterId, 'CREATED', null, 'PENDING', 'Request submitted']);
    run('INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [crypto.randomUUID(), req1Id, adminId, 'VERIFIED', 'PENDING', 'VERIFIED', 'Verified by admin']);
    run('INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [crypto.randomUUID(), req1Id, volunteerId, 'ASSIGNED', 'VERIFIED', 'IN_PROGRESS', 'Task accepted by volunteer']);
    run('INSERT INTO request_audit_logs (id, request_id, actor_id, action, from_status, to_status, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [crypto.randomUUID(), req2Id, requesterId, 'CREATED', null, 'PENDING', 'Request submitted']);
  });

  console.log('Seed data inserted');

  closeDb();
  console.log('Database setup complete. File:', new URL('../server/data/aidsync.sqlite', import.meta.url).pathname);
}

setup().catch(err => {
  console.error('Setup failed:', err);
  process.exit(1);
});
