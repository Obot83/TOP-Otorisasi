import { mockApiRequest, resetDemoDatabase } from './mockApi';

export { resetDemoDatabase };

const isNative =
  typeof window !== 'undefined' &&
  (window.Capacitor?.isNativePlatform?.() || window.location.protocol === 'capacitor:');

const DEFAULT_API_BASE = isNative ? 'http://192.168.1.6:8090/api/v1' : '/api/v1';

export function isDemoMode() {
  if (typeof window === 'undefined') return true;
  const override = localStorage.getItem('top_auth_demo_mode');
  if (override === 'false') return false;
  if (override === 'true') return true;
  if (import.meta.env.VITE_DEMO_MODE === 'false') return false;
  return true;
}

export function setDemoMode(enabled) {
  localStorage.setItem('top_auth_demo_mode', enabled ? 'true' : 'false');
}

export function getApiBase() {
  return localStorage.getItem('top_auth_api_base') || DEFAULT_API_BASE;
}

export function setApiBase(url) {
  if (!url) {
    localStorage.removeItem('top_auth_api_base');
  } else {
    localStorage.setItem('top_auth_api_base', url.replace(/\/+$/, ''));
  }
}

export function getDeviceId() {
  let id = localStorage.getItem('top_auth_device_id');
  if (!id) {
    id = 'dev-mobile-' + Math.random().toString(36).substring(2, 10);
    localStorage.setItem('top_auth_device_id', id);
  }
  return id;
}

export async function apiRequest(path, options = {}) {
  if (isDemoMode()) {
    return mockApiRequest(path, options);
  }
  const token = localStorage.getItem('top_auth_token');
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Device-ID': getDeviceId(),
    'X-App-Version': '1.2.0',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method.toUpperCase())) {
    headers['X-Idempotency-Key'] = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout || 8000);

  try {
    const res = await fetch(`${getApiBase()}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.message || `HTTP ${res.status}`);
      err.status = res.status;
      err.code = json.code || 'API_ERROR';
      err.data = json;
      throw err;
    }
    return json;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('Koneksi ke server melebihi batas waktu (Offline/Timeout).');
      timeoutErr.code = 'GATEWAY_TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  }
}

export const formatIDR = (val) => {
  const n = Number(val || 0);
  if (n === 0) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
};

export const formatLimit = (val) => {
  const n = Number(val || 0);
  if (n === 0) return 'Tanpa Batas (Unlimited)';
  return formatIDR(n);
};

export const formatRemaining = (sec) => {
  if (sec <= 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};
