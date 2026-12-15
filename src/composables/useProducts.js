import { onMounted, ref } from 'vue'
import { getProducts } from '../api/productsApi'

// Загружает список товаров и следит за состояниями loading / error.
// reload() — «Повторить» после ошибки.
export function useProducts() {
  const products = ref([])
  const loading = ref(true)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    try {
      products.value = await getProducts()
    } catch (err) {
      error.value = err.message || 'Не удалось загрузить товары'
    } finally {
      loading.value = false
    }
  }

  onMounted(load)

  return { products, loading, error, reload: load }
}
