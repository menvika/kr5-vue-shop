import { onBeforeUnmount, ref } from 'vue'

// Кнопка корзины на 600 мс получает класс is-added (короткая подсветка после добавления)
export function useAddedFlash(duration = 600) {
  const added = ref(false)
  let timer = null

  function flash() {
    added.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      added.value = false
    }, duration)
  }

  onBeforeUnmount(() => clearTimeout(timer))

  return { added, flash }
}
