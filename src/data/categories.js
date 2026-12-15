// Список категорий для фильтра. value совпадает с product.category в products.json.
export const categories = [
  { value: 'mono', label: 'Моно-букеты' },
  { value: 'mixed', label: 'Авторские букеты' },
  { value: 'basket', label: 'Букеты в корзине' },
]

export function getCategoryLabel(value) {
  const found = categories.find((category) => category.value === value)
  return found ? found.label : 'Без категории'
}
