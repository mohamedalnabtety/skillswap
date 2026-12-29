const BASE = '/api';

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(BASE + path, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  me: () => request('/auth/me'),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  logout: () => request('/auth/logout', { method: 'POST' }),

  updateProfile: (body) => request('/me', { method: 'PATCH', body }),
  saveSkills: (body) => request('/me/skills', { method: 'PUT', body }),

  member: (id) => request(`/users/${id}`),
  matches: () => request('/matches'),
  stats: () => request('/stats'),

  threads: () => request('/messages/threads'),
  conversation: (userId) => request(`/messages/${userId}`),
  sendMessage: (to, body) => request('/messages', { method: 'POST', body: { to, body } }),
};
