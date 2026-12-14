<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import CatalogState from '../components/CatalogState.vue'
import { products, categories, price, addProduct, favorites, toggleFavorite } from '../store/shop'
const route = useRoute()
const item = computed(() => products.value.find(p => String(p.id) === route.params.productId))
</script>
<template>
  <RouterLink class="back" to="/catalog">← В каталог</RouterLink>
  <CatalogState>
    <article v-if="item" class="detail">
      <img class="detailphoto" :src="item.image" :alt="item.title">
      <div><p class="category">{{ categories[item.category] }}</p><h1>{{ item.title }}</h1>
        <p>{{ item.description }}</p><p class="muted">★ {{ item.rating }} · Отзывов: {{ item.reviews }}</p>
        <dl><div v-for="[key, value] in item.specs" :key="key"><dt>{{ key }}</dt><dd>{{ value }}</dd></div></dl>
        <h2>{{ price(item.price) }}</h2><p>{{ item.isAvailable ? 'В наличии' : 'Нет в наличии' }}</p>
        <div class="actions"><button :disabled="!item.isAvailable" @click="addProduct(item)">В корзину</button>
          <button class="secondary" :aria-pressed="favorites.includes(item.id)" @click="toggleFavorite(item.id)">{{ favorites.includes(item.id) ? 'Убрать из избранного' : 'В избранное' }}</button></div>
        <RouterLink v-if="item.isAvailable" class="textlink back" :to="{ path: '/order', query: { product: item.id } }">Оставить заявку на букет →</RouterLink>
      </div>
    </article>
    <div v-else class="panel"><h1>Товар не найден</h1><p>Возможно, букет уже сняли с продажи.</p><RouterLink to="/catalog" class="button">Открыть каталог</RouterLink></div>
  </CatalogState>
</template>
