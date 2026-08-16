import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { DB_PATH } from '../config/env.js';

let db = null;

export async function initDb() {
  if (db) return db;
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');
  return db;
}

export function one(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const normalizedParams = Array.isArray(params) ? params : [params];
  return db.prepare(sql).get(...normalizedParams);
}

export function all(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const normalizedParams = Array.isArray(params) ? params : [params];
  return db.prepare(sql).all(...normalizedParams);
}

export function run(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const normalizedParams = Array.isArray(params) ? params : [params];
  return db.prepare(sql).run(...normalizedParams);
}

export function exec(sql) {
  if (!db) throw new Error('Database not initialized');
  db.exec(sql);
}

export function tx(fn) {
  if (!db) throw new Error('Database not initialized');
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function closeDb() {
  if (!db) return;
  db.close();
  db = null;
}

