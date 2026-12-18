export const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

export const uid = (prefix = 'id') =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export const today = () => new Date().toISOString().slice(0, 10);

export const prettyDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });