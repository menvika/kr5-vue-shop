<script setup>
import { ref, watch } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import ProductDialog from './components/ProductDialog.vue'
import { useToast } from './composables/useToast'

const { message } = useToast()

// Гифка тоста подгружается только при первом показе (быстрее первая загрузка страницы),
// а текст остаётся на месте, пока тост плавно исчезает.
const toastImage = ref('')
const toastText = ref('')
watch(message, (value) => {
  if (!value) return
  toastText.value = value
  if (!toastImage.value) toastImage.value = `${import.meta.env.BASE_URL}images/cat_toast1.gif`
})
</script>

<template>
  <a class="skip-link" href="#main">Перейти к основному содержимому</a>

  <!-- SVG-спрайт с иконками: дальше они подключаются через <use href="#icon-..."> -->
  <svg class="icon-sprite" aria-hidden="true" focusable="false" style="display: none">
    <symbol id="icon-cart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="9" cy="21" r="1"></circle>
      <circle cx="19" cy="21" r="1"></circle>
      <path d="M2.5 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6"></path>
    </symbol>
    <symbol id="icon-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"></path>
    </symbol>
  </svg>

  <AppHeader />

  <main id="main" tabindex="-1">
    <RouterView />
  </main>

  <!-- Всплывающее сообщение (например, «Товар добавлен в корзину») -->
  <div class="toast" :class="{ 'is-visible': message }" role="status" aria-live="polite">
    <img class="toast__image" :src="toastImage || undefined" alt="" width="240" height="240" />
    <span class="toast__text">{{ toastText }}</span>
  </div>

  <!-- Окно «Подробнее» из карточек товара -->
  <ProductDialog />

  <footer>
    <p>&copy; 2026 Учебный проект. Все права защищены.</p>
    <p>Дисциплина: Фронтенд и бэкенд разработка · КР №5 (Vue 3)</p>
  </footer>
</template>
