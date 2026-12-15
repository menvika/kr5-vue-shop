// API-слой. Сейчас данные берутся из public/products.json через fetch.
// Чтобы подключить настоящий backend, достаточно заменить DATA_URL на адрес сервера
// (например, `/api/products`) — компоненты менять не придётся, они вызывают только
// getProducts() и getProductById().

const DATA_URL = `${import.meta.env.BASE_URL}products.json`
const NETWORK_DELAY_MS = 450 // имитация задержки сети: видно состояние загрузки

let cache = null // кэш ответа, чтобы не скачивать файл на каждой странице

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function loadAll() {
  if (cache) return cache

  await wait(NETWORK_DELAY_MS)

  let response
  try {
    response = await fetch(DATA_URL)
  } catch {
    throw new Error('Нет соединения: не удалось загрузить список товаров.')
  }
  if (!response.ok) {
    throw new Error(`Сервер вернул ошибку ${response.status}. Попробуйте позже.`)
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('Файл с товарами повреждён (ошибка JSON).')
  }
  if (!Array.isArray(data)) {
    throw new Error('Неверный формат данных: ожидался массив товаров.')
  }

  cache = data
  return cache
}

// Возвращает копию массива, чтобы вызывающий код случайно не изменил кэш.
export async function getProducts() {
  const all = await loadAll()
  return [...all]
}

// Возвращает товар или null, если такого id нет.
export async function getProductById(productId) {
  const id = Number(productId)
  if (!Number.isInteger(id)) return null
  const all = await loadAll()
  return all.find((product) => product.id === id) ?? null
}
