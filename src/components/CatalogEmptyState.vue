<script setup>
import { categories } from '../data/categories'

// Пустой результат каталога: кнопка сброса и быстрые кнопки категорий
defineProps({
  query: { type: String, default: '' },
})
const emit = defineEmits(['reset', 'select-category'])
</script>

<template>
  <div class="empty-state">
    <h3 class="empty-state__title">Ничего не найдено</h3>
    <p>{{ query.trim() ? `По запросу «${query.trim()}» товаров не нашлось.` : 'Под выбранные фильтры товаров нет.' }}</p>
    <p>Измените запрос, ослабьте фильтры или посмотрите категории:</p>
    <div class="empty-state__actions">
      <button class="button" type="button" @click="emit('reset')">Сбросить все фильтры</button>
      <button v-for="item in categories" :key="item.value" class="chip" type="button" @click="emit('select-category', item.value)">
        {{ item.label }}
      </button>
    </div>
  </div>
</template>
