import { ref } from 'vue'

// Какой товар сейчас показан в модальном окне «Подробнее» (null — окно закрыто).
// Состояние общее: карточку нажимают в списке, а само окно живёт в App.vue.
const product = ref(null)

export function useProductDialog() {
  function openProduct(value) {
    product.value = value
  }

  function closeProduct() {
    product.value = null
  }

  return { product, openProduct, closeProduct }
}
