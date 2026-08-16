import { apiFetch } from './api.js';

export function login(email, password) {
  return apiFetch('/auth/login', { method: 'POST', body: { email, password } });
}

export function register(name, email, password, role) {
  return apiFetch('/auth/register', { method: 'POST', body: { name, email, password, role } });
}

export function fetchMe() {
  return apiFetch('/auth/me');
}
