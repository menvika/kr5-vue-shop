<script setup>
import { RouterLink } from 'vue-router'

// items: [{ label: 'Главная', to: '/' }, { label: 'Каталог', to: '/catalog' }, { label: 'Товар' }]
// Последний элемент без `to` — текущая страница.
defineProps({
  items: { type: Array, required: true },
})
</script>

<template>
  <nav class="breadcrumbs" aria-label="Хлебные крошки">
    <template v-for="(item, index) in items" :key="index">
      <span v-if="index > 0" class="breadcrumbs__separator" aria-hidden="true">/</span>
      <RouterLink v-if="item.to" :to="item.to">{{ item.label }}</RouterLink>
      <span v-else aria-current="page">{{ item.label }}</span>
    </template>
  </nav>
</template>
