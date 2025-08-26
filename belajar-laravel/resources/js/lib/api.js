// simple fetch helper untuk Sanctum cookie-based
export async function ensureCsrf() {
  await fetch('/sanctum/csrf-cookie', { credentials: 'include' });
}

export async function apiFetch(path, { method = 'GET', headers = {}, body } = {}) {
  const opts = { method, credentials: 'include', headers: { ...headers } };
  if (body instanceof FormData) {
    opts.body = body;
  } else if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = typeof data === 'string' ? data : (data?.message || 'Request failed');
    throw new Error(msg);
  }
  return data;
}
