// FRONT END: the only file that knows the backend's URLs.
async function call(path, opts = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Something went wrong');
  return body;
}
const post = (path, data) => call(path, { method: 'POST', body: JSON.stringify(data || {}) });

export const api = {
  me: () => call('/api/auth/me'),
  login: creds => post('/api/auth/login', creds),
  signup: creds => post('/api/auth/signup', creds),
  logout: () => post('/api/auth/logout'),
  sessions: (from, to) => call(`/api/sessions?from=${from.toISOString()}&to=${to.toISOString()}`),
  tap: (side, deviceId) => post('/api/sessions', { side, deviceId }),
  focus: () => call('/api/device'),
  claim: deviceId => post('/api/device', { deviceId }),
};
