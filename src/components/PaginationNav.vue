<script setup>
defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true },
})
const emit = defineEmits(['update:page'])
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Страницы каталога">
    <button
      v-for="number in totalPages"
      :key="number"
      type="button"
      :aria-current="number === page ? 'page' : undefined"
      :aria-label="`Страница ${number}`"
      @click="emit('update:page', number)"
    >
      {{ number }}
    </button>
  </nav>
</template>
