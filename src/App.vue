<script setup>
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import { useToast } from './composables/useToast'

const { message } = useToast()
</script>

<template>
  <a class="skip-link" href="#main">Перейти к основному содержимому</a>
  <AppHeader />

  <main id="main" tabindex="-1">
    <RouterView />
  </main>

  <footer class="site-footer">
    <p>&copy; 2026 Учебный проект. Все права защищены.</p>
    <p>Дисциплина: Фронтенд и бэкенд разработка · КР №5 (Vue 3)</p>
  </footer>

  <!-- Всплывающее сообщение (например, «Товар добавлен в корзину») -->
  <div class="toast" :class="{ 'is-visible': message }" role="status" aria-live="polite">
    {{ message }}
  </div>
</template>
