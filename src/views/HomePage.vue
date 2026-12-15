<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import ProductList from '../components/ProductList.vue'
import SkeletonGrid from '../components/SkeletonGrid.vue'
import ErrorMessage from '../components/ErrorMessage.vue'
import { useProducts } from '../composables/useProducts'
import { sortProducts } from '../utils/productUtils'

const { products, loading, error, reload } = useProducts()

// Три доступных товара с лучшим рейтингом
const popular = computed(() =>
  sortProducts(
    products.value.filter((product) => product.isAvailable),
    'rating-desc'
  ).slice(0, 3)
)

const base = import.meta.env.BASE_URL
</script>

<template>
  <section class="hero">
    <picture>
      <source
        type="image/webp"
        :srcset="`${base}images/hero-640.webp 640w, ${base}images/hero-1200.webp 1200w`"
        sizes="100vw"
      />
      <img
        class="hero__image"
        :src="`${base}images/hero-640.jpg`"
        :srcset="`${base}images/hero-640.jpg 640w, ${base}images/hero-1200.jpg 1200w`"
        sizes="100vw"
        alt=""
        width="1200"
        height="800"
        fetchpriority="high"
      />
    </picture>
    <div class="hero__content">
      <h1>Учебный интернет-магазин букетов</h1>
      <p>
        Одностраничное приложение на Vue 3: каталог с поиском и фильтрами, страница товара, корзина с
        промокодами и форма заявки.
      </p>
      <RouterLink class="button" to="/catalog">Перейти в каталог</RouterLink>
    </div>
  </section>

  <section class="section">
    <h2>Популярные букеты</h2>
    <SkeletonGrid v-if="loading" :count="3" />
    <ErrorMessage v-else-if="error" :message="error" @retry="reload" />
    <ProductList v-else :products="popular" />
  </section>

  <section class="section">
    <h2>Как это работает</h2>
    <ol class="steps">
      <li>Выберите букет в каталоге — можно искать по названию и фильтровать по категории.</li>
      <li>Добавьте его в корзину и при желании примените промокод <strong>SPRING10</strong>.</li>
      <li>Оформите заявку: мы проверим данные и подготовим заказ.</li>
    </ol>
  </section>
</template>
