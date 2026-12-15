<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SearchInput from './SearchInput.vue'
import { categories } from '../data/categories'

// defineModel — короткая запись двустороннего v-model (Vue 3.4+).
// Родитель подключает: v-model:category="..." v-model:price-from="..." и т. д.
const query = defineModel('query', { type: String, default: '' })
const category = defineModel('category', { type: String, default: 'all' })
const priceFrom = defineModel('priceFrom', { type: [String, Number], default: '' })
const priceTo = defineModel('priceTo', { type: [String, Number], default: '' })
const onlyAvailable = defineModel('onlyAvailable', { type: Boolean, default: false })
const onlyFavorites = defineModel('onlyFavorites', { type: Boolean, default: false })

defineProps({
  favoritesCount: { type: Number, default: 0 },
  priceHint: { type: String, default: '' },
})
const emit = defineEmits(['reset'])

/* Фильтры на телефоне свёрнуты, на широком экране всегда раскрыты */
const details = ref(null)
const desktop = window.matchMedia('(min-width: 1024px)')
const isDesktop = ref(desktop.matches)

function sync() {
  isDesktop.value = desktop.matches
  if (details.value) details.value.open = desktop.matches
}

function onToggle() {
  if (desktop.matches && details.value && !details.value.open) details.value.open = true
}

onMounted(() => {
  sync()
  desktop.addEventListener('change', sync)
})

onBeforeUnmount(() => desktop.removeEventListener('change', sync))
</script>

<template>
  <details ref="details" class="filters-toggle" open @toggle="onToggle">
    <summary :tabindex="isDesktop ? -1 : 0"><h2 class="filters-heading">Фильтры</h2></summary>

    <form class="filters-form" id="filters-form" action="#" method="get" @submit.prevent>
      <SearchInput v-model="query" />

      <div class="form-field">
        <label for="category-select">Категория</label>
        <select id="category-select" name="category" v-model="category">
          <option value="all">Все категории</option>
          <option v-for="item in categories" :key="item.value" :value="item.value">
            {{ item.label }}
          </option>
        </select>
      </div>

      <fieldset>
        <legend>Цена, руб.</legend>
        <label for="price-from">От</label>
        <input id="price-from" name="price-from" type="number" min="0" inputmode="numeric" placeholder="0" v-model="priceFrom" />
        <label for="price-to">До</label>
        <input id="price-to" name="price-to" type="number" min="0" inputmode="numeric" placeholder="20000" v-model="priceTo" />
        <small class="filters-hint" id="price-hint" role="status">{{ priceHint }}</small>
      </fieldset>

      <div class="filters-checks">
        <label class="choice"><input type="checkbox" id="only-available" name="available" v-model="onlyAvailable" /> Только в наличии</label>
        <label class="choice">
          <input type="checkbox" id="only-favorites" name="favorites" v-model="onlyFavorites" /> Только избранное (<span id="favorites-count">{{ favoritesCount }}</span>)
        </label>
      </div>

      <button class="button button--outline" type="button" id="reset-filters" @click="emit('reset')">Сбросить фильтры</button>
    </form>
  </details>
</template>
