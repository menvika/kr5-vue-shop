<script setup>
import { status, loadCatalog } from '../store/shop'
</script>
<template>
  <div v-if="status === 'loading'" class="panel" role="status">Загружаем букеты…</div>
  <div v-else-if="status === 'error'" class="panel" role="alert">
    <h2>Не удалось загрузить каталог</h2><p>Проверьте соединение и попробуйте ещё раз.</p>
    <button @click="loadCatalog">Повторить загрузку</button>
  </div>
  <slot v-else />
</template>
