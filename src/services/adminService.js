import { apiFetch } from './api.js';

export function getMetrics() {
  return apiFetch('/admin/metrics');
}

export function getVolunteers() {
  return apiFetch('/admin/volunteers');
}
