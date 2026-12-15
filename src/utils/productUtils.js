// Чистые функции для каталога: поиск, фильтр, сортировка, разбиение на страницы.
// Они ничего не знают про Vue, поэтому их легко проверять и переиспользовать.

export const PAGE_SIZE = 6

export const sortOptions = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Цена: по возрастанию' },
  { value: 'price-desc', label: 'Цена: по убыванию' },
  { value: 'title-asc', label: 'Название: А–Я' },
  { value: 'title-desc', label: 'Название: Я–А' },
  { value: 'rating-desc', label: 'Рейтинг: сначала высокий' },
]

// «ё» считаем как «е», регистр не важен
export function normalizeText(text) {
  return String(text).toLowerCase().replace(/ё/g, 'е').trim()
}

// Каждое слово запроса должно встретиться в названии
export function matchesQuery(product, query) {
  const title = normalizeText(product.title)
  return normalizeText(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => title.includes(word))
}

// Диапазон цен из полей «От» и «До». Пустое поле — граница не задана.
// Если «От» больше «До», диапазон считается неверным и не применяется.
export function getPriceRange({ priceFrom, priceTo }) {
  const toNumber = (value) => {
    if (value === '' || value === null || value === undefined) return null
    const number = Number(value)
    return Number.isFinite(number) ? number : null
  }
  const from = toNumber(priceFrom)
  const to = toNumber(priceTo)
  if (from !== null && to !== null && from > to) return { from: null, to: null, invalid: true }
  return { from, to, invalid: false }
}

export function filterProducts(list, { query, category, priceFrom, priceTo, onlyAvailable, onlyFavorites, favoriteIds }) {
  const range = getPriceRange({ priceFrom, priceTo })

  return list.filter((product) => {
    if (query && !matchesQuery(product, query)) return false
    if (category !== 'all' && product.category !== category) return false
    if (onlyAvailable && !product.isAvailable) return false
    if (onlyFavorites && !favoriteIds.includes(product.id)) return false
    if (range.from !== null && product.price < range.from) return false
    if (range.to !== null && product.price > range.to) return false
    return true
  })
}

// Сортируется КОПИЯ массива, исходный порядок не меняется
export function sortProducts(list, sortKey) {
  const sorted = [...list]
  switch (sortKey) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'title-asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title, 'ru'))
    case 'title-desc':
      return sorted.sort((a, b) => b.title.localeCompare(a.title, 'ru'))
    case 'rating-desc':
      return sorted.sort((a, b) => b.rating - a.rating)
    default:
      return sorted
  }
}

export function paginate(list, page, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
  const current = Math.min(Math.max(page, 1), totalPages)
  const start = (current - 1) * pageSize
  return { items: list.slice(start, start + pageSize), totalPages, current }
}
