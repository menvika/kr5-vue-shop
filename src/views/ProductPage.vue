<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import ProductPicture from '../components/ProductPicture.vue'
import ProductList from '../components/ProductList.vue'
import SkeletonGrid from '../components/SkeletonGrid.vue'
import ErrorMessage from '../components/ErrorMessage.vue'
import { getProductById, getProducts } from '../api/productsApi'
import { getCategoryLabel } from '../data/categories'
import { useCart, MAX_QTY } from '../composables/useCart'
import { useFavorites } from '../composables/useFavorites'
import { useToast } from '../composables/useToast'
import { formatPrice, formatRating } from '../utils/format'

// useRoute() даёт доступ к параметрам адреса: /catalog/:productId -> route.params.productId
const route = useRoute()
const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()
const { showToast } = useToast()

const product = ref(null)
const similar = ref([])
const loading = ref(true)
const error = ref('')
const quantity = ref(1)

let requestId = 0 // защита от «гонки»: показываем ответ только на последний запрос

async function load() {
  const currentRequest = ++requestId
  loading.value = true
  error.value = ''
  product.value = null
  quantity.value = 1

  try {
    const found = await getProductById(route.params.productId)
    if (currentRequest !== requestId) return
    product.value = found

    if (found) {
      const all = await getProducts()
      if (currentRequest !== requestId) return
      const others = all.filter((item) => item.id !== found.id)
      const sameCategory = others.filter((item) => item.category === found.category)
      const rest = others.filter((item) => item.category !== found.category)
      similar.value = [...sameCategory, ...rest].slice(0, 3)
      document.title = `${found.title} — Учебный интернет-магазин букетов`
    } else {
      document.title = 'Товар не найден — Учебный интернет-магазин букетов'
    }
  } catch (err) {
    if (currentRequest !== requestId) return
    error.value = err.message || 'Не удалось загрузить товар'
  } finally {
    if (currentRequest === requestId) loading.value = false
  }
}

// При переходе с одного товара на другой компонент не пересоздаётся, поэтому следим за параметром
watch(() => route.params.productId, load, { immediate: true })

const safeQuantity = computed(() => Math.max(1, Math.min(Number(quantity.value) || 1, MAX_QTY)))

function onAdd() {
  addToCart(product.value.id, safeQuantity.value)
  quantity.value = safeQuantity.value
  showToast(`«${product.value.title}» добавлен в корзину`)
}

function onToggleFavorite() {
  const added = toggleFavorite(product.value.id)
  showToast(added ? 'Добавлено в избранное' : 'Убрано из избранного')
}
</script>

<template>
  <nav class="breadcrumbs" aria-label="Хлебные крошки">
    <RouterLink to="/">Главная</RouterLink>
    <span aria-hidden="true">/</span>
    <RouterLink to="/catalog">Каталог</RouterLink>
    <span aria-hidden="true">/</span>
    <span aria-current="page">{{ product ? product.title : 'Товар' }}</span>
  </nav>

  <SkeletonGrid v-if="loading" :count="1" />
  <ErrorMessage v-else-if="error" :message="error" @retry="load" />

  <!-- Несуществующий товар: /catalog/999 -->
  <div v-else-if="!product" class="empty-state">
    <h1 class="empty-state__title">Товар не найден</h1>
    <p>Возможно, ссылка устарела. Выберите букет в каталоге.</p>
    <div class="empty-state__actions">
      <RouterLink class="button" to="/catalog">Назад в каталог</RouterLink>
    </div>
  </div>

  <template v-else>
    <article class="product-page">
      <div class="product-page__media">
        <ProductPicture
          :product="product"
          sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 45vw, 520px"
          eager
        />
      </div>

      <div class="product-page__info">
        <p class="eyebrow">{{ getCategoryLabel(product.category) }}</p>
        <h1>{{ product.title }}</h1>
        <p class="product-page__rating">{{ formatRating(product) }}</p>
        <p class="product-page__price">{{ formatPrice(product.price) }}</p>
        <p class="stock" :class="{ 'is-out': !product.isAvailable }">
          {{ product.isAvailable ? 'В наличии' : 'Нет в наличии' }}
        </p>
        <p>{{ product.description }}</p>

        <h2 class="product-page__subtitle">Характеристики</h2>
        <div class="table-wrapper">
          <table class="specs-table">
            <caption class="visually-hidden">Характеристики: {{ product.title }}</caption>
            <tbody>
              <tr v-for="[name, value] in product.specs" :key="name">
                <th scope="row">{{ name }}</th>
                <td>{{ value }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="product-page__actions">
          <div class="form-field product-page__qty">
            <label for="product-qty">Количество</label>
            <input id="product-qty" v-model.number="quantity" type="number" min="1" :max="MAX_QTY" inputmode="numeric" />
          </div>
          <button class="button" type="button" :disabled="!product.isAvailable" @click="onAdd">В корзину</button>
          <RouterLink
            v-if="product.isAvailable"
            class="button button--outline"
            :to="{ path: '/order', query: { product: product.id } }"
          >
            Заказать
          </RouterLink>
          <button
            class="favorite-button favorite-button--inline"
            :class="{ 'is-active': isFavorite(product.id) }"
            type="button"
            :aria-pressed="isFavorite(product.id)"
            :aria-label="`В избранное: ${product.title}`"
            @click="onToggleFavorite"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"
              />
            </svg>
          </button>
        </div>

        <p><RouterLink to="/catalog">← Назад в каталог</RouterLink></p>
      </div>
    </article>

    <section class="section">
      <h2>Похожие букеты</h2>
      <ProductList :products="similar" />
    </section>
  </template>
</template>
