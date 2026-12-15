<script setup>
import SearchInput from './SearchInput.vue'
import { categories } from '../data/categories'
import { sortOptions } from '../utils/productUtils'

// defineModel — короткая запись двустороннего v-model (Vue 3.4+).
// Родитель подключает: v-model:category="..." v-model:sort="..." и т. д.
const query = defineModel('query', { type: String, default: '' })
const category = defineModel('category', { type: String, default: 'all' })
const sort = defineModel('sort', { type: String, default: 'default' })
const onlyAvailable = defineModel('onlyAvailable', { type: Boolean, default: false })
const onlyFavorites = defineModel('onlyFavorites', { type: Boolean, default: false })

defineProps({
  favoritesCount: { type: Number, default: 0 },
})
const emit = defineEmits(['reset'])
</script>

<template>
  <form class="filters-form" @submit.prevent>
    <SearchInput v-model="query" />

    <div class="form-field">
      <label for="category-select">Категория</label>
      <select id="category-select" v-model="category">
        <option value="all">Все категории</option>
        <option v-for="item in categories" :key="item.value" :value="item.value">
          {{ item.label }}
        </option>
      </select>
    </div>

    <div class="form-field">
      <label for="sort-select">Сортировка</label>
      <select id="sort-select" v-model="sort">
        <option v-for="option in sortOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>

    <label class="choice">
      <input v-model="onlyAvailable" type="checkbox" /> Только в наличии
    </label>
    <label class="choice">
      <input v-model="onlyFavorites" type="checkbox" /> Только избранное ({{ favoritesCount }})
    </label>

    <button class="button button--outline" type="button" @click="emit('reset')">Сбросить фильтры</button>
  </form>
</template>
