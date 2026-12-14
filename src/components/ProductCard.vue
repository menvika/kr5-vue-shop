<script setup>
import { categories, price, favorites, toggleFavorite, addProduct } from '../store/shop'
defineProps({ product: { type: Object, required: true } })
</script>
<template>
  <article class="card">
    <div class="photo">
      <RouterLink :to="'/catalog/' + product.id" :aria-label="'Подробнее: ' + product.title"><img :src="product.image" :alt="product.title" loading="lazy"></RouterLink>
      <button class="heart" :aria-pressed="favorites.includes(product.id)" :aria-label="'В избранное: ' + product.title" @click="toggleFavorite(product.id)">{{ favorites.includes(product.id) ? '♥' : '♡' }}</button>
    </div>
    <div class="category">{{ categories[product.category] }}</div>
    <h3><RouterLink :to="'/catalog/' + product.id">{{ product.title }}</RouterLink></h3>
    <p class="muted small">{{ product.isAvailable ? 'В наличии' : 'Нет в наличии' }}</p>
    <div class="cardfoot"><strong>{{ price(product.price) }}</strong>
      <button class="add" :disabled="!product.isAvailable" :aria-label="'В корзину: ' + product.title" @click="addProduct(product)">В корзину</button>
    </div>
  </article>
</template>
