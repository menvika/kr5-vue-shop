<script setup>
import ProductCard from './ProductCard.vue'
import { useCart } from '../composables/useCart'
import { useFavorites } from '../composables/useFavorites'
import { useProductDialog } from '../composables/useProductDialog'
import { useToast } from '../composables/useToast'

// Пустой список обрабатывает родитель (в каталоге — CatalogEmptyState)
defineProps({
  products: { type: Array, required: true },
  sizes: { type: String, default: undefined },
})

const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()
const { openProduct } = useProductDialog()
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
  <div class="products-grid">
    <ProductCard
      v-for="product in products"
      :key="product.id"
      :product="product"
      :sizes="sizes"
      :is-favorite="isFavorite(product.id)"
      @add-to-cart="onAdd"
      @toggle-favorite="onToggleFavorite"
      @open-details="openProduct"
    />
  </div>
</template>
