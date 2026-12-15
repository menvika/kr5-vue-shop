import { computed, ref, watch } from 'vue'
import { readStorage, writeStorage } from '../utils/storage'

const KEY = 'kr5-favorites'

const ids = ref(
  (() => {
    const stored = readStorage(KEY, [])
    if (!Array.isArray(stored)) return []
    return stored.filter((id, index) => Number.isInteger(id) && stored.indexOf(id) === index)
  })()
)

watch(ids, (value) => writeStorage(KEY, value), { deep: true })

export function useFavorites() {
  const count = computed(() => ids.value.length)

  function isFavorite(productId) {
    return ids.value.includes(productId)
  }

  // true — добавили, false — убрали
  function toggleFavorite(productId) {
    if (isFavorite(productId)) {
      ids.value = ids.value.filter((id) => id !== productId)
      return false
    }
    ids.value.push(productId)
    return true
  }

  return { ids, count, isFavorite, toggleFavorite }
}
