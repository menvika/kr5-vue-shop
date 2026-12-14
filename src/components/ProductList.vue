<script setup>
import ProductCard from './ProductCard.vue'
defineProps({ items: { type: Array, required: true } })
</script>
<template>
  <div v-if="items.length" class="grid"><ProductCard v-for="product in items" :key="product.id" :product="product" /></div>
  <div v-else class="panel"><slot>В каталоге пока нет букетов.</slot></div>
</template>
