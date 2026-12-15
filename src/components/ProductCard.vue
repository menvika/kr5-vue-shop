<script setup>
import { RouterLink } from 'vue-router'
import ProductPicture from './ProductPicture.vue'
import { getCategoryLabel } from '../data/categories'
import { formatPrice, formatRating } from '../utils/format'

// props — данные приходят от родителя; emit — карточка сообщает родителю о действиях
defineProps({
  product: { type: Object, required: true },
  isFavorite: { type: Boolean, default: false },
})
const emit = defineEmits(['add-to-cart', 'toggle-favorite'])
</script>

<template>
  <article class="product-card" :class="{ 'product-card--unavailable': !product.isAvailable }">
    <div class="product-card__media">
      <RouterLink :to="`/catalog/${product.id}`" tabindex="-1" aria-hidden="true">
        <ProductPicture :product="product" />
      </RouterLink>
      <span v-if="!product.isAvailable" class="product-card__badge">Нет в наличии</span>
      <button
        class="favorite-button"
        :class="{ 'is-active': isFavorite }"
        type="button"
        :aria-pressed="isFavorite"
        :aria-label="`В избранное: ${product.title}`"
        @click="emit('toggle-favorite', product)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"
          />
        </svg>
      </button>
    </div>

    <p class="product-card__category">{{ getCategoryLabel(product.category) }}</p>
    <h3 class="product-card__title">{{ product.title }}</h3>
    <p class="product-card__rating">{{ formatRating(product) }}</p>
    <p class="product-card__description">{{ product.description }}</p>
    <p class="product-card__price">{{ formatPrice(product.price) }}</p>
    <p class="stock" :class="{ 'is-out': !product.isAvailable }">
      {{ product.isAvailable ? 'В наличии' : 'Нет в наличии' }}
    </p>

    <div class="product-card__actions">
      <RouterLink class="button" :to="`/catalog/${product.id}`" :aria-label="`Подробнее: ${product.title}`">
        Подробнее
      </RouterLink>
      <button
        class="icon-button"
        type="button"
        :disabled="!product.isAvailable"
        :aria-label="product.isAvailable ? `Добавить в корзину: ${product.title}` : 'Нет в наличии'"
        @click="emit('add-to-cart', product)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="9" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.5 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6" />
        </svg>
      </button>
    </div>
  </article>
</template>
