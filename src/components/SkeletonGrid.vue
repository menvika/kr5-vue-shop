<script setup>
// Заглушки на время загрузки: серые блоки на месте будущих карточек
defineProps({
  count: { type: Number, default: 3 },
})
</script>

<template>
  <div class="products-grid" aria-busy="true" aria-label="Загрузка товаров">
    <div v-for="n in count" :key="n" class="product-card skeleton-card">
      <div class="skeleton skeleton--image"></div>
      <div class="skeleton skeleton--line"></div>
      <div class="skeleton skeleton--line skeleton--short"></div>
      <div class="skeleton skeleton--button"></div>
    </div>
  </div>
</template>
