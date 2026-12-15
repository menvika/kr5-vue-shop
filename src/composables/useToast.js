import { ref } from 'vue'

const message = ref('')
let timer = null

export function useToast() {
  function showToast(text) {
    message.value = text
    clearTimeout(timer)
    timer = setTimeout(() => {
      message.value = ''
    }, 2500)
  }
  return { message, showToast }
}
