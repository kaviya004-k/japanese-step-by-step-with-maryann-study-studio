import { defaultProgress } from './storage';

const TOKEN_KEY = 'mari_anne_jp_studio_token';
const OFFLINE_ACCOUNTS_KEY = 'maryann_jp_offline_accounts_v1';

function isOfflineFileMode() {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}

function readOfflineAccounts() {
  try {
    const raw = localStorage.getItem(OFFLINE_ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeOfflineAccounts(accounts) {
  try {
    localStorage.setItem(OFFLINE_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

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

export async function getAuthConfig() {
  if (isOfflineFileMode()) {
    return {
      googleClientId: '',
      googleConfigured: false,
      devAuthEnabled: false,
      offlineMode: true,
    };
  }
  return apiRequest('/api/auth/config');
}

export async function registerWithEmail({ name, email, password }) {
  if (isOfflineFileMode()) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim() || cleanEmail.split('@')[0];
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid Gmail or email address.');
    }
    if (String(password || '').length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }
    const accounts = readOfflineAccounts();
    if (accounts[cleanEmail]) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }
    const user = {
      id: `offline:${cleanEmail}`,
      email: cleanEmail,
      name: cleanName,
      avatarUrl: '',
      authProvider: 'email',
    };
    const progress = { ...defaultProgress };
    accounts[cleanEmail] = { user, password, progress };
    writeOfflineAccounts(accounts);
    setStoredToken(cleanEmail);
    return { token: cleanEmail, user, progress };
  }

  const data = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  setStoredToken(data.token);
  return data;
}

export async function loginWithEmail({ email, password }) {
  if (isOfflineFileMode()) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const accounts = readOfflineAccounts();
    const found = accounts[cleanEmail];
    if (!found || found.password !== password) {
      throw new Error('Invalid email or password.');
    }
    setStoredToken(cleanEmail);
    return { token: cleanEmail, user: found.user, progress: found.progress };
  }

  const data = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setStoredToken(data.token);
  return data;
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

export async function fetchMe() {
  if (isOfflineFileMode()) {
    const email = getStoredToken();
    const accounts = readOfflineAccounts();
    const found = accounts[email];
    if (!found) {
      throw new Error('Session expired');
    }
    return { user: found.user, progress: found.progress };
  }
  return apiRequest('/api/me');
}

export async function saveUserProgress(progress) {
  if (isOfflineFileMode()) {
    const email = getStoredToken();
    const accounts = readOfflineAccounts();
    if (accounts[email]) {
      accounts[email].progress = progress;
      writeOfflineAccounts(accounts);
    }
    return { progress };
  }

  return apiRequest('/api/progress', {
    method: 'PUT',
    body: JSON.stringify({ progress }),
  });
}

export async function resetUserProgress() {
  if (isOfflineFileMode()) {
    const email = getStoredToken();
    const accounts = readOfflineAccounts();
    const fresh = { ...defaultProgress };
    if (accounts[email]) {
      accounts[email].progress = fresh;
      writeOfflineAccounts(accounts);
    }
    return { progress: fresh };
  }

  return apiRequest('/api/progress/reset', {
    method: 'POST',
  });
}

export function logoutSession() {
  setStoredToken('');
}
