import { apiFetch } from './api.js';

export function listOpenTasks(params = {}) {
  const query = new URLSearchParams();
  if (params.urgency) query.set('urgency', params.urgency);
  if (params.location) query.set('location', params.location);
  const qs = query.toString();
  return apiFetch(`/volunteers/tasks${qs ? `?${qs}` : ''}`);
}

export function listMyTasks() {
  return apiFetch('/volunteers/tasks?mine=true');
}

export function acceptTask(id) {
  return apiFetch(`/volunteers/tasks/${id}/accept`, { method: 'POST' });
}

export function completeTask(id) {
  return apiFetch(`/volunteers/tasks/${id}/complete`, { method: 'POST' });
}

export function updateAvailability(availability) {
  return apiFetch('/volunteers/availability', { method: 'PATCH', body: { availability } });
}
