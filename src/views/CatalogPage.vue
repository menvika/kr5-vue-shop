<script setup>
import { ref, computed } from 'vue'
import SearchInput from '../components/SearchInput.vue'
import ProductList from '../components/ProductList.vue'
import CatalogState from '../components/CatalogState.vue'
import { products, favorites, categories } from '../store/shop'
const props = defineProps({ onlyFavorites: Boolean })
const query = ref('')
const category = ref('')
const sort = ref('')
const inStock = ref(false)
const normalize = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е')
const items = computed(() => {
  const words = normalize(query.value.trim()).split(/\s+/)
  const result = products.value.filter(p =>
    (!props.onlyFavorites || favorites.value.includes(p.id)) &&
    words.every(word => normalize(p.title).includes(word)) &&
    (!category.value || p.category === category.value) && (!inStock.value || p.isAvailable))
  if (sort.value === 'asc') result.sort((a, b) => a.price - b.price)
  if (sort.value === 'desc') result.sort((a, b) => b.price - a.price)
  if (sort.value === 'name') result.sort((a, b) => a.title.localeCompare(b.title, 'ru'))
  return result
})
function reset() {
  query.value = ''
  category.value = ''
  sort.value = ''
  inStock.value = false
}
</script>
<template>
  <h1>{{ onlyFavorites ? 'Избранное' : 'Каталог букетов' }}</h1>
  <CatalogState>
    <div class="filters">
      <SearchInput v-model="query" />
      <label>Категория<select v-model="category"><option value="">Все категории</option><option v-for="(label, key) in categories" :key="key" :value="key">{{ label }}</option></select></label>
      <label>Сортировка<select v-model="sort"><option value="">По умолчанию</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option><option value="name">По названию А–Я</option></select></label>
    </div>
    <div class="resultbar"><label class="check"><input v-model="inStock" type="checkbox">Только в наличии</label><span aria-live="polite">Найдено: {{ items.length }}</span></div>
    <ProductList :items="items"><template v-if="onlyFavorites && !favorites.length">
      <h2>Пока нет избранных букетов</h2><p>Нажмите сердечко на фотографии букета, чтобы сохранить его здесь.</p><RouterLink class="button" to="/catalog">Выбрать букет</RouterLink>
    </template><template v-else-if="products.length">
      <h2>Букеты не найдены</h2><button @click="reset">Сбросить фильтры</button>
    </template><template v-else>В каталоге пока нет букетов.</template></ProductList>
  </CatalogState>
</template>
