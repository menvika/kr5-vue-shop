// Безопасная работа с localStorage: данные из хранилища считаем недоверенными.
export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // приватный режим или переполненное хранилище — не критично
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}
