import { computed, ref, watch } from 'vue'
import { getProducts } from '../api/productsApi'
import { readSaved, save } from '../utils/storage'

export const categories = { mixed: 'Авторские букеты', mono: 'Моно-букеты', basket: 'Букеты в корзине' }
const ruble = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 })
export const price = value => ruble.format(value)
export const products = ref([])
export const status = ref('loading')

export async function loadCatalog() {
  status.value = 'loading'
  try {
    products.value = await getProducts()
    status.value = 'ready'
  } catch {
    status.value = 'error'
  }
}

const savedCart = readSaved('cart', {})
const quantities = ref(Object.fromEntries(Object.entries(savedCart).filter(([id, quantity]) =>
  /^\d+$/.test(id) && Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99)))
const savedFavorites = readSaved('favorites', [])
export const favorites = ref(Array.isArray(savedFavorites) ? savedFavorites.filter(Number.isSafeInteger) : [])
export const promo = ref(readSaved('promo', ''))
watch(quantities, value => save('cart', value), { deep: true, flush: 'sync' })
watch(favorites, value => save('favorites', value), { flush: 'sync' })
watch(promo, value => save('promo', value), { flush: 'sync' })

export function toggleFavorite(id) {
  favorites.value = favorites.value.includes(id)
    ? favorites.value.filter(item => item !== id)
    : [...favorites.value, id]
}

export function setQuantity(id, quantity) {
  if (quantity <= 0) delete quantities.value[id]
  else quantities.value[id] = Math.min(99, quantity)
}

export const notice = ref('')
let noticeTimer
export function addProduct(product) {
  if (!product.isAvailable) return
  const previous = quantities.value[product.id] ?? 0
  setQuantity(product.id, previous + 1)
  notice.value = previous >= 99 ? 'В корзине уже 99 таких букетов' : product.title + ' — в корзине'
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 2200)
}

export const lines = computed(() => products.value
  .filter(product => product.isAvailable && quantities.value[product.id])
  .map(product => ({ product, quantity: quantities.value[product.id] })))
export const count = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0))
export const subtotal = computed(() => lines.value.reduce((sum, line) => sum + line.quantity * line.product.price, 0))
export const discount = computed(() => {
  if (promo.value === 'SPRING10') return Math.round(subtotal.value * 0.1)
  if (promo.value === 'FLOWERS500' && subtotal.value >= 5000) return 500
  return 0
})
export const total = computed(() => subtotal.value - discount.value)
export function clearCart() {
  quantities.value = {}
  promo.value = ''
}
