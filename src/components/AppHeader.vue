<script setup>
import { count, favorites } from '../store/shop'
</script>
<template>
  <header><div class="wrap topbar">
    <RouterLink class="brand" to="/" aria-label="FL, главная"><b>FL</b><span>Цветочная<br>студия</span></RouterLink>
    <nav aria-label="Основное меню">
      <RouterLink to="/catalog">Каталог</RouterLink>
      <RouterLink to="/favorites">Избранное<span v-if="favorites.length"> · {{ favorites.length }}</span></RouterLink>
      <RouterLink class="bag" to="/cart">Корзина <span>{{ count }}</span></RouterLink>
    </nav>
  </div></header>
</template>
