// 12700 -> «12 700 руб.»
export function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU').format(value) + ' руб.'
}

// pluralize(2, ['товар', 'товара', 'товаров']) -> «товара»
export function pluralize(count, forms) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1]
  return forms[2]
}

export function formatRating(product) {
  const word = pluralize(product.reviews, ['отзыв', 'отзыва', 'отзывов'])
  return `★ ${product.rating.toFixed(1)} · ${product.reviews} ${word}`
}

// Короткий рейтинг для карточки: «★ 4.8 (23)»
export function formatCardRating(product) {
  return `★ ${product.rating.toFixed(1)} (${product.reviews})`
}
