import { apiFetch } from './api.js';

export function listMyRequests() {
  return apiFetch('/requests');
}

export function createRequest(data) {
  return apiFetch('/requests', { method: 'POST', body: data });
}

export function getRequest(id) {
  return apiFetch(`/requests/${id}`);
}

export function patchStatus(id, status, note) {
  return apiFetch(`/requests/${id}/status`, { method: 'PATCH', body: { status, note } });
}
