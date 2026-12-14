<script setup>
import CatalogState from '../components/CatalogState.vue'
import ProductList from '../components/ProductList.vue'
import { products } from '../store/shop'
</script>
<template>
  <section class="hero">
    <div class="hero-copy"><h1>Букеты для<br><em>особых дней</em></h1>
      <p>Пионы, розы и сезонные цветы в авторских композициях и корзинах.</p>
      <RouterLink class="button" to="/catalog">Выбрать букет <span>↗</span></RouterLink>
    </div>
    <img src="/images/hero-1200.webp" alt="Разноцветные георгины и ромашки в цветочной композиции" fetchpriority="high">
  </section>
  <section><div class="sectionhead"><h2>Популярные букеты</h2><RouterLink class="textlink" to="/catalog">Весь каталог →</RouterLink></div>
    <CatalogState><ProductList :items="products.slice(0, 4)" /></CatalogState>
  </section>
</template>
