<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCart } from '../composables/useCart'
import { pluralize } from '../utils/format'

const { count } = useCart()
const route = useRoute()

const nav = ref(null)
const toggle = ref(null)
const menuOpen = ref(false)

// При переходе на другую страницу меню на телефоне закрывается
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  }
)

// Esc закрывает меню и возвращает фокус на кнопку
function onKeydown(event) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    toggle.value?.focus()
  }
}

// Клик вне меню закрывает его
function onDocumentClick(event) {
  if (nav.value && !nav.value.contains(event.target)) menuOpen.value = false
}

// На широком экране меню всегда раскрыто, поэтому «открытое» состояние сбрасываем
const wide = window.matchMedia('(min-width: 768px)')
function onBreakpointChange() {
  menuOpen.value = false
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('click', onDocumentClick)
  wide.addEventListener('change', onBreakpointChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('click', onDocumentClick)
  wide.removeEventListener('change', onBreakpointChange)
})
</script>

<template>
  <header>
    <div class="site-header">
      <nav ref="nav" class="site-nav is-collapsible" :class="{ 'is-open': menuOpen }" aria-label="Основная навигация">
        <RouterLink class="site-logo" to="/" aria-label="FL — на главную">FL</RouterLink>

        <button
          ref="toggle"
          class="nav-toggle"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="site-menu"
          @click="menuOpen = !menuOpen"
        >
          <span class="nav-toggle__bars" aria-hidden="true"></span>
          <span>Меню</span>
        </button>

        <ul class="site-nav__list" id="site-menu">
          <li><RouterLink to="/">Главная</RouterLink></li>
          <li><RouterLink to="/catalog">Каталог</RouterLink></li>
          <li><RouterLink to="/delivery">Доставка и оплата</RouterLink></li>
          <li><RouterLink to="/contacts">Контакты</RouterLink></li>
        </ul>

        <div class="site-nav__actions">
          <RouterLink
            class="cart-button cart-button--header"
            id="header-basket"
            to="/cart"
            :aria-label="count > 0 ? `Корзина: ${count} ${pluralize(count, ['товар', 'товара', 'товаров'])}` : 'Корзина'"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-cart"></use></svg>
            <span v-if="count > 0" class="cart-badge">{{ count }}</span>
          </RouterLink>
        </div>
      </nav>
    </div>
  </header>
</template>
