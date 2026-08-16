import { initDb, one, all, closeDb } from '../server/src/db/db.js';

async function verify() {
  await initDb();
  
  const tables = all("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").map(r => r.name);
  console.log('Tables (' + tables.length + '):', tables.join(', '));
  
  const userCount = all('SELECT COUNT(*) as c FROM users')[0].c;
  console.log('Users:', userCount);
  
  const resourceCount = all('SELECT COUNT(*) as c FROM resources')[0].c;
  console.log('Resources:', resourceCount);
  
  const requestCount = all('SELECT COUNT(*) as c FROM relief_requests')[0].c;
  console.log('Relief Requests:', requestCount);
  
  const taskCount = all('SELECT COUNT(*) as c FROM task_assignments')[0].c;
  console.log('Task Assignments:', taskCount);
  
  const auditCount = all('SELECT COUNT(*) as c FROM request_audit_logs')[0].c;
  console.log('Audit Log Entries:', auditCount);

  const health = one('SELECT 1 as ok');
  console.log('DB Health:', health.ok === 1 ? 'PASS' : 'FAIL');
  
  closeDb();
  console.log('Verification complete');
}

verify().catch(e => { console.error(e); process.exit(1); });
