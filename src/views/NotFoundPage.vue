<script setup>
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="empty-state">
    <p class="not-found__code">404</p>
    <h1 class="empty-state__title">Страница не найдена</h1>
    <p>Адреса <code>{{ route.path }}</code> в приложении нет. Проверьте ссылку или вернитесь на главную.</p>
    <div class="empty-state__actions">
      <RouterLink class="button" to="/">На главную</RouterLink>
      <RouterLink class="button button--outline" to="/catalog">В каталог</RouterLink>
    </div>
  </section>
</template>
