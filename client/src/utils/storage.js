// Safe localStorage helpers: never throw on corrupt JSON or blocked storage.
export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable – ignore */
  }
}

export function remove(...keys) {
  try {
    keys.forEach((k) => localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}
