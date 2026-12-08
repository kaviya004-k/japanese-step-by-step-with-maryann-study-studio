const TOKEN_KEY = 'mari_anne_jp_studio_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function apiRequest(url, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function getAuthConfig() {
  return apiRequest('/api/auth/config');
}

export async function loginWithGoogle(credential) {
  const data = await apiRequest('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });
  setStoredToken(data.token);
  return data;
}

export async function loginWithDev({ email, name }) {
  const data = await apiRequest('/api/auth/dev', {
    method: 'POST',
    body: JSON.stringify({ email, name }),
  });
  setStoredToken(data.token);
  return data;
}

export function fetchMe() {
  return apiRequest('/api/me');
}

export function saveUserProgress(progress) {
  return apiRequest('/api/progress', {
    method: 'PUT',
    body: JSON.stringify({ progress }),
  });
}

export function resetUserProgress() {
  return apiRequest('/api/progress/reset', {
    method: 'POST',
  });
}

export function logoutSession() {
  setStoredToken('');
}
