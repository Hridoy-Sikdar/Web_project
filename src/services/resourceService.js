import { apiFetch } from './api.js';

export function listResources() {
  return apiFetch('/resources');
}

export function createResource(data) {
  return apiFetch('/resources', { method: 'POST', body: data });
}

export function updateResource(id, data) {
  return apiFetch(`/resources/${id}`, { method: 'PATCH', body: data });
}

export function allocateResource(data) {
  return apiFetch('/resources/allocate', { method: 'POST', body: data });
}
