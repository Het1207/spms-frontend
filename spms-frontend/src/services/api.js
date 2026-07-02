// ─── API fetch wrapper ─────────────────────────────────────────────────────────
// Uses native fetch. When VITE_USE_MOCK=true, services bypass this entirely.
// When connecting to the real .NET API, set VITE_USE_MOCK=false and VITE_API_BASE_URL.

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

function getToken() {
  return localStorage.getItem('spms_token');
}

export async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    localStorage.removeItem('spms_token');
    window.location.href = '/login';
    return;
  }

  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }

  if (!res.ok) {
    throw new Error(data?.message ?? `Request failed: ${res.status}`);
  }

  return data;
}

export const apiGet    = (endpoint) => apiFetch(endpoint);
export const apiPost   = (endpoint, body) => apiFetch(endpoint, { method: 'POST',   body: JSON.stringify(body) });
export const apiPut    = (endpoint, body) => apiFetch(endpoint, { method: 'PUT',    body: JSON.stringify(body) });
export const apiDelete = (endpoint)      => apiFetch(endpoint, { method: 'DELETE' });
