import { promoCodes } from '../data/promoCodes'

// Сумма корзины: reduce сворачивает массив строк в одно число
export function getSubtotal(lines) {
  return lines.reduce((sum, line) => sum + line.product.price * line.qty, 0)
}

export function getTotalCount(items) {
  return items.reduce((sum, item) => sum + item.qty, 0)
}

// Скидка по промокоду. Не может быть больше суммы заказа.
export function getDiscount(subtotal, code) {
  const promo = promoCodes[code]
  if (!promo) return { discount: 0, active: false, note: '' }

  if (subtotal < promo.minTotal) {
    return {
      discount: 0,
      active: false,
      note: `Промокод ${code} действует при заказе от ${promo.minTotal} руб.`,
    }
  }
  const raw = promo.type === 'percent' ? (subtotal * promo.value) / 100 : promo.value
  return { discount: Math.min(Math.round(raw), subtotal), active: true, note: '' }
}

export function calculateTotals(lines, code) {
  const subtotal = getSubtotal(lines)
  const { discount, note } = code ? getDiscount(subtotal, code) : { discount: 0, note: '' }
  return { subtotal, discount, total: subtotal - discount, note }
}
