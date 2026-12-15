<script setup>
import ProductCard from './ProductCard.vue'
import EmptyState from './EmptyState.vue'
import { useCart } from '../composables/useCart'
import { useFavorites } from '../composables/useFavorites'
import { useToast } from '../composables/useToast'

defineProps({
  products: { type: Array, required: true },
})
const emit = defineEmits(['reset'])

const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()
const { showToast } = useToast()

function onAdd(product) {
  addToCart(product.id)
  showToast(`«${product.title}» добавлен в корзину`)
}

function onToggleFavorite(product) {
  const added = toggleFavorite(product.id)
  showToast(added ? `«${product.title}» в избранном` : `«${product.title}» убран из избранного`)
}
</script>

<template>
  <div v-if="products.length > 0" class="products-grid">
    <ProductCard
      v-for="product in products"
      :key="product.id"
      :product="product"
      :is-favorite="isFavorite(product.id)"
      @add-to-cart="onAdd"
      @toggle-favorite="onToggleFavorite"
    />
  </div>

  <!-- Пустое состояние: кнопки действий передаются в слот -->
  <EmptyState v-else title="Ничего не найдено" text="Измените запрос или ослабьте фильтры.">
    <button class="button" type="button" @click="emit('reset')">Сбросить все фильтры</button>
  </EmptyState>
</template>
