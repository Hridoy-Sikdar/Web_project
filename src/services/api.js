const BASE_URL = '/api';

export async function apiFetch(path, { method, body } = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method: method || (body ? 'POST' : 'GET'),
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error(`Request failed (HTTP ${res.status})`);
  }

  if (!json.success) {
    const error = new Error(json.message || 'Request failed');
    error.status = res.status;
    if (res.status === 401) {
      localStorage.removeItem('token');
      window.location.reload();
    }
    throw error;
  }

  return json.data;
}
