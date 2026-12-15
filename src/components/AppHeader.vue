<script setup>
import { ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCart } from '../composables/useCart'

const { count } = useCart()
const route = useRoute()
const menuOpen = ref(false)

// При переходе на другую страницу меню на телефоне закрывается
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  }
)
</script>

<template>
  <header class="site-header">
    <nav class="site-nav" aria-label="Основная навигация">
      <RouterLink class="site-logo" to="/" aria-label="FL — на главную">FL</RouterLink>

      <div class="site-nav__actions">
        <RouterLink
          class="icon-button cart-link"
          to="/cart"
          :aria-label="count > 0 ? `Корзина: ${count} шт.` : 'Корзина'"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.5 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6" />
          </svg>
          <span v-if="count > 0" class="cart-badge">{{ count }}</span>
        </RouterLink>

        <button
          class="nav-toggle"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="site-menu"
          @click="menuOpen = !menuOpen"
        >
          <span class="nav-toggle__bars" aria-hidden="true"></span>
          <span>Меню</span>
        </button>
      </div>

      <ul id="site-menu" class="site-nav__list" :class="{ 'is-open': menuOpen }">
        <li><RouterLink to="/">Главная</RouterLink></li>
        <li><RouterLink to="/catalog">Каталог</RouterLink></li>
        <li><RouterLink to="/cart">Корзина</RouterLink></li>
      </ul>
    </nav>
  </header>
</template>
