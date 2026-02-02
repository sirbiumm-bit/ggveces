export function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  const parsed = safeJsonParse<T>(localStorage.getItem(key));
  return parsed ?? fallback;
}

export function saveToStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function nowMs(): number {
  return Date.now();
}

export function formatRuDateTime(ms: number): string {
  return new Date(ms).toLocaleString('ru-RU');
}

export function formatRuDate(ms: number): string {
  return new Date(ms).toLocaleDateString('ru-RU');
}
