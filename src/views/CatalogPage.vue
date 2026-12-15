<script setup>
import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CatalogControls from '../components/CatalogControls.vue'
import ProductList from '../components/ProductList.vue'
import PaginationNav from '../components/PaginationNav.vue'
import SkeletonGrid from '../components/SkeletonGrid.vue'
import ErrorMessage from '../components/ErrorMessage.vue'
import { categories } from '../data/categories'
import { useProducts } from '../composables/useProducts'
import { useFavorites } from '../composables/useFavorites'
import { filterProducts, sortProducts, paginate, sortOptions } from '../utils/productUtils'
import { pluralize } from '../utils/format'

const route = useRoute()
const router = useRouter()
const { products, loading, error, reload } = useProducts()
const { ids: favoriteIds, count: favoritesCount } = useFavorites()

/* ---------- Состояние фильтров хранится в адресе страницы ---------- */

const defaults = { query: '', category: 'all', sort: 'default', onlyAvailable: false, onlyFavorites: false, page: 1 }

// Читаем query-параметры и проверяем каждый (адрес могут написать вручную)
function stateFromQuery(query) {
  const first = (value) => (Array.isArray(value) ? value[0] : value)
  const category = first(query.category)
  const sort = first(query.sort)
  return {
    query: String(first(query.q) ?? '').slice(0, 60),
    category: categories.some((item) => item.value === category) ? category : 'all',
    sort: sortOptions.some((option) => option.value === sort) ? sort : 'default',
    onlyAvailable: first(query.available) === '1',
    onlyFavorites: first(query.favorites) === '1',
    page: Math.max(1, parseInt(first(query.page), 10) || 1),
  }
}

// В адрес попадают только значения, отличающиеся от значений по умолчанию
function queryFromState(state) {
  const query = {}
  if (state.query.trim()) query.q = state.query.trim()
  if (state.category !== defaults.category) query.category = state.category
  if (state.sort !== defaults.sort) query.sort = state.sort
  if (state.onlyAvailable) query.available = '1'
  if (state.onlyFavorites) query.favorites = '1'
  if (state.page > 1) query.page = String(state.page)
  return query
}

const state = reactive(stateFromQuery(route.query))

// Состояние -> адрес
watch(
  state,
  () => {
    const next = queryFromState(state)
    if (JSON.stringify(next) !== JSON.stringify(queryFromState(stateFromQuery(route.query)))) {
      router.replace({ query: next })
    }
  },
  { deep: true }
)

// Адрес -> состояние (кнопки «назад/вперёд», ссылки вида /catalog?category=mono)
watch(
  () => route.query,
  (query) => {
    const fromUrl = stateFromQuery(query)
    if (JSON.stringify(queryFromState(fromUrl)) !== JSON.stringify(queryFromState(state))) {
      Object.assign(state, fromUrl)
    }
  }
)

// Любое изменение фильтра возвращает на первую страницу
function filterModel(key) {
  return computed({
    get: () => state[key],
    set: (value) => {
      state[key] = value
      state.page = 1
    },
  })
}
const query = filterModel('query')
const category = filterModel('category')
const sort = filterModel('sort')
const onlyAvailable = filterModel('onlyAvailable')
const onlyFavorites = filterModel('onlyFavorites')

function resetFilters() {
  Object.assign(state, defaults)
}

/* ---------- Цепочка: фильтр -> сортировка копии -> страница ---------- */

const filtered = computed(() =>
  filterProducts(products.value, {
    query: state.query,
    category: state.category,
    onlyAvailable: state.onlyAvailable,
    onlyFavorites: state.onlyFavorites,
    favoriteIds: favoriteIds.value,
  })
)
const sorted = computed(() => sortProducts(filtered.value, state.sort))
const pageData = computed(() => paginate(sorted.value, state.page))

const foundText = computed(() => {
  const found = sorted.value.length
  const base = `Найдено: ${found} ${pluralize(found, ['товар', 'товара', 'товаров'])}`
  return pageData.value.totalPages > 1 ? `${base} · страница ${pageData.value.current} из ${pageData.value.totalPages}` : base
})

function selectCategory(value) {
  Object.assign(state, defaults, { category: value })
}
</script>

<template>
  <section class="section">
    <h1>Каталог товаров</h1>
    <p>Ищите букет по названию, выбирайте категорию и сортируйте список — страница обновляется сразу.</p>
  </section>

  <div class="catalog-layout">
    <aside class="catalog-filters" aria-label="Фильтры каталога">
      <h2 class="filters-heading">Фильтры</h2>
      <CatalogControls
        v-model:query="query"
        v-model:category="category"
        v-model:sort="sort"
        v-model:only-available="onlyAvailable"
        v-model:only-favorites="onlyFavorites"
        :favorites-count="favoritesCount"
        @reset="resetFilters"
      />
    </aside>

    <section class="catalog-products" aria-label="Список товаров">
      <SkeletonGrid v-if="loading" :count="6" />
      <ErrorMessage v-else-if="error" :message="error" @retry="reload" />
      <template v-else>
        <p class="catalog-count" role="status" aria-live="polite">{{ foundText }}</p>
        <ProductList :products="pageData.items" @reset="resetFilters" />

        <!-- Быстрые кнопки категорий в пустом результате -->
        <div v-if="sorted.length === 0" class="quick-categories">
          <span>Посмотрите категории:</span>
          <button v-for="item in categories" :key="item.value" class="chip" type="button" @click="selectCategory(item.value)">
            {{ item.label }}
          </button>
        </div>

        <PaginationNav :page="pageData.current" :total-pages="pageData.totalPages" @update:page="state.page = $event" />
      </template>
    </section>
  </div>
</template>
