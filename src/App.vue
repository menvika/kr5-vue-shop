<script setup>
import { onMounted } from 'vue'
import AppHeader from './components/AppHeader.vue'
import { loadCatalog, notice } from './store/shop'
onMounted(loadCatalog)
</script>
<template>
  <a class="skip" href="#main">К содержанию</a>
  <AppHeader />
  <main id="main" class="wrap"><RouterView :key="$route.path" /></main>
  <footer><div class="wrap"><span class="signature">FL</span><span>Цветочная студия</span><RouterLink to="/order">Оставить заявку ↗</RouterLink></div></footer>
  <div role="status" class="toast" :class="{ visible: notice }">{{ notice }}</div>
</template>
