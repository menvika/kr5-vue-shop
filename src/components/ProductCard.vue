<script setup>
import ProductPicture from './ProductPicture.vue'
import { useAddedFlash } from '../composables/useAddedFlash'
import { getCategoryLabel } from '../data/categories'
import { formatCardRating, formatPrice } from '../utils/format'

// props — данные приходят от родителя; emit — карточка сообщает родителю о действиях
const props = defineProps({
  product: { type: Object, required: true },
  isFavorite: { type: Boolean, default: false },
  sizes: { type: String, default: '(max-width: 599px) calc(100vw - 64px), (max-width: 899px) 45vw, 330px' },
})
const emit = defineEmits(['add-to-cart', 'toggle-favorite', 'open-details'])

const { added, flash } = useAddedFlash()

function onAdd() {
  emit('add-to-cart', props.product)
  flash()
}
</script>

<template>
  <article class="product-card" :class="{ 'product-card--unavailable': !product.isAvailable }" :data-id="product.id" :data-category="product.category">
    <div class="product-card__media">
      <span v-if="!product.isAvailable" class="product-card__badge product-card__badge--out">Нет в наличии</span>

      <ProductPicture :product="product" :sizes="sizes" image-class="product-card__image" />

      <button
        class="favorite-button"
        :class="{ 'is-active': isFavorite }"
        type="button"
        :aria-pressed="isFavorite"
        :aria-label="`В избранное: ${product.title}`"
        @click="emit('toggle-favorite', product)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-heart"></use></svg>
      </button>
    </div>

    <p class="product-card__category">{{ getCategoryLabel(product.category) }}</p>
    <h3>{{ product.title }}</h3>
    <p class="product-card__rating">{{ formatCardRating(product) }}</p>
    <p class="product-price">Цена: {{ formatPrice(product.price) }}</p>
    <p class="product-card__stock" :class="{ 'is-out': !product.isAvailable }">
      {{ product.isAvailable ? 'В наличии' : 'Нет в наличии' }}
    </p>

    <div class="product-card__actions">
      <button
        class="button product-card__details"
        type="button"
        :aria-label="`Подробнее: ${product.title}`"
        @click="emit('open-details', product)"
      >
        Подробнее
      </button>
      <button
        class="cart-button"
        :class="{ 'is-added': added }"
        type="button"
        :disabled="!product.isAvailable"
        :aria-label="product.isAvailable ? `Добавить в корзину: ${product.title}` : 'Нет в наличии'"
        @click="onAdd"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-cart"></use></svg>
      </button>
    </div>
  </article>
</template>
