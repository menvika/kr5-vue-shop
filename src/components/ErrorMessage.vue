<script setup>
defineProps({
  message: { type: String, required: true },
})
const emit = defineEmits(['retry'])
</script>

<template>
  <div class="error-box" role="alert">
    <h2 class="error-box__title">Не удалось загрузить данные</h2>
    <p>{{ message }}</p>
    <button class="button" type="button" @click="emit('retry')">Повторить загрузку</button>
  </div>
</template>
