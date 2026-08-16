DROP TABLE IF EXISTS request_audit_logs;
DROP TABLE IF EXISTS resource_allocations;
DROP TABLE IF EXISTS task_assignments;
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS relief_requests;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('ADMIN','VOLUNTEER','REQUESTER')),
  availability TEXT DEFAULT 'AVAILABLE' CHECK(availability IN ('AVAILABLE','UNAVAILABLE','BUSY')),
  location TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE relief_requests (
  id TEXT PRIMARY KEY,
  requester_id TEXT NOT NULL REFERENCES users(id),
  need_type TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  urgency TEXT NOT NULL CHECK(urgency IN ('LOW','MEDIUM','HIGH','CRITICAL')),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','VERIFIED','IN_PROGRESS','COMPLETED','CANCELLED')),
  contact_name TEXT,
  contact_phone TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE task_assignments (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES relief_requests(id),
  volunteer_id TEXT NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','COMPLETED','CANCELLED')),
  assigned_at TEXT DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT
);

CREATE UNIQUE INDEX one_active_assignment ON task_assignments(request_id) WHERE status='ACTIVE';

CREATE TABLE resources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('FOOD','MEDICINE','SHELTER','RESCUE','OTHER')),
  quantity INTEGER NOT NULL CHECK(quantity >= 0),
  unit TEXT NOT NULL,
  low_stock_threshold INTEGER NOT NULL DEFAULT 10,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE resource_allocations (
  id TEXT PRIMARY KEY,
  resource_id TEXT NOT NULL REFERENCES resources(id),
  request_id TEXT NOT NULL REFERENCES relief_requests(id),
  quantity INTEGER NOT NULL CHECK(quantity > 0),
  allocated_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE request_audit_logs (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES relief_requests(id),
  actor_id TEXT NOT NULL REFERENCES users(id),
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  note TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_requests_status ON relief_requests(status);
CREATE INDEX idx_requests_requester ON relief_requests(requester_id);
CREATE INDEX idx_tasks_volunteer ON task_assignments(volunteer_id);
CREATE INDEX idx_alloc_request ON resource_allocations(request_id);
CREATE INDEX idx_audit_request ON request_audit_logs(request_id);
