import crypto from 'crypto';
import { one, run } from '../db/db.js';
import { ok, err } from '../utils/response.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signJwt } from '../utils/jwt.js';

export function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) return err('Missing fields', 400);
    if (!['REQUESTER', 'VOLUNTEER'].includes(role)) return err('Invalid role', 400);

    const existing = one('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) return err('Email already registered', 409);

    const id = crypto.randomUUID();
    const passwordHash = hashPassword(password);

    run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [id, name, email, passwordHash, role]);

    const token = signJwt({ sub: id, role, name }, 86400);
    res.status(201).json(ok({ token, user: { id, name, email, role, availability: 'AVAILABLE' } }));
  } catch (error) {
    next(error);
  }
}

export function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return err('Missing fields', 400);

    const user = one('SELECT * FROM users WHERE email = ?', [email]);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return err('Invalid email or password', 401);
    }

    const token = signJwt({ sub: user.id, role: user.role, name: user.name }, 86400);
    const { password_hash, ...safeUser } = user;
    res.json(ok({ token, user: safeUser }));
  } catch (error) {
    next(error);
  }
}

export function me(req, res) {
  const { password_hash, ...safeUser } = req.user;
  res.json(ok(safeUser));
}
