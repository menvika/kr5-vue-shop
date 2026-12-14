export function readSaved(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('fl.kr5.' + key)) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    if (value === null) localStorage.removeItem('fl.kr5.' + key)
    else localStorage.setItem('fl.kr5.' + key, JSON.stringify(value))
  } catch {
    // При недоступном хранилище магазин продолжает работать в памяти.
  }
}
