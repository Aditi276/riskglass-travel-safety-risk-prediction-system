const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  return sessionStorage.getItem('riskglass_token');
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: () => request('/auth/me', { auth: true }),

  // destinations
  listDestinations: (q) => request(`/destinations${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  getDestination: (slug) => request(`/destinations/${slug}`),
  liveWarnings: () => request('/destinations/warnings/live'),

  // plans
  listPlans: () => request('/plans', { auth: true }),
  addPlan: (payload) => request('/plans', { method: 'POST', body: payload, auth: true }),
  deletePlan: (id) => request(`/plans/${id}`, { method: 'DELETE', auth: true }),

  // subscriptions
  listSubscriptions: () => request('/subscriptions', { auth: true }),
  subscribe: (destinationSlug) => request('/subscriptions', { method: 'POST', body: { destinationSlug }, auth: true }),
  updateSubscription: (id, payload) => request(`/subscriptions/${id}`, { method: 'PATCH', body: payload, auth: true }),
  unsubscribe: (id) => request(`/subscriptions/${id}`, { method: 'DELETE', auth: true }),

  // reports
  submitReport: (payload) => request('/reports', { method: 'POST', body: payload, auth: true }),
  listReports: () => request('/reports', { auth: true }),
  updateReport: (id, payload) => request(`/reports/${id}`, { method: 'PATCH', body: payload, auth: true }),

  // admin
  listOverrides: () => request('/admin/overrides', { auth: true }),
  setOverride: (slug, payload) => request(`/admin/overrides/${slug}`, { method: 'PUT', body: payload, auth: true }),
  analytics: () => request('/admin/analytics', { auth: true }),
  reportDownloadUrl: () => `${BASE_URL}/admin/report`,
};

export { getToken, BASE_URL };
