import { computed, ref, watch } from 'vue'
import { readStorage, writeStorage } from '../utils/storage'
import { getTotalCount } from '../utils/cartUtils'
import { promoCodes } from '../data/promoCodes'
import { getDiscount } from '../utils/cartUtils'

// Состояние корзины создаётся один раз на уровне модуля, поэтому все компоненты
// (шапка, каталог, корзина) видят одни и те же данные.
const CART_KEY = 'kr5-cart'
const PROMO_KEY = 'kr5-promo'
export const MAX_QTY = 20

function sanitizeCart(stored) {
  if (!Array.isArray(stored)) return []
  const merged = new Map()
  for (const item of stored) {
    const valid = item && Number.isInteger(item.id) && Number.isInteger(item.qty) && item.qty > 0
    if (!valid) continue
    merged.set(item.id, Math.min((merged.get(item.id) || 0) + item.qty, MAX_QTY))
  }
  return Array.from(merged, ([id, qty]) => ({ id, qty }))
}

function sanitizePromo(stored) {
  return typeof stored === 'string' && Object.hasOwn(promoCodes, stored) ? stored : ''
}

const items = ref(sanitizeCart(readStorage(CART_KEY, [])))
const promoCode = ref(sanitizePromo(readStorage(PROMO_KEY, '')))

// Любое изменение сразу сохраняется в localStorage
watch(items, (value) => writeStorage(CART_KEY, value), { deep: true })
watch(promoCode, (value) => writeStorage(PROMO_KEY, value))

// Изменения из другой вкладки
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY) items.value = sanitizeCart(readStorage(CART_KEY, []))
    if (event.key === PROMO_KEY) promoCode.value = sanitizePromo(readStorage(PROMO_KEY, ''))
  })
}

export function useCart() {
  const count = computed(() => getTotalCount(items.value))

  function addToCart(productId, quantity = 1) {
    const qty = Math.max(1, Math.min(Number(quantity) || 1, MAX_QTY))
    const existing = items.value.find((item) => item.id === productId)
    if (existing) existing.qty = Math.min(existing.qty + qty, MAX_QTY)
    else items.value.push({ id: productId, qty })
  }

  function changeQuantity(productId, delta) {
    const item = items.value.find((entry) => entry.id === productId)
    if (!item) return
    const next = item.qty + delta
    if (next < 1) removeFromCart(productId)
    else item.qty = Math.min(next, MAX_QTY)
  }

  function removeFromCart(productId) {
    items.value = items.value.filter((item) => item.id !== productId)
  }

  function clearCart() {
    items.value = []
    promoCode.value = ''
  }

  // Возвращает { ok, message } — компонент сам решает, где показать текст
  function applyPromo(rawCode, subtotal) {
    const code = String(rawCode).trim().toUpperCase()
    if (!code) return { ok: false, message: 'Введите промокод' }
    if (!Object.hasOwn(promoCodes, code)) return { ok: false, message: 'Такого промокода нет' }

    const check = getDiscount(subtotal, code)
    if (!check.active) return { ok: false, message: check.note }

    promoCode.value = code
    return { ok: true, message: `Промокод ${code} применён: ${promoCodes[code].label}` }
  }

  function removePromo() {
    promoCode.value = ''
  }

  return { items, count, promoCode, addToCart, changeQuantity, removeFromCart, clearCart, applyPromo, removePromo }
}
