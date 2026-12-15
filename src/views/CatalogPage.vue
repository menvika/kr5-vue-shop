<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import CatalogControls from '../components/CatalogControls.vue'
import CatalogEmptyState from '../components/CatalogEmptyState.vue'
import ProductList from '../components/ProductList.vue'
import PaginationNav from '../components/PaginationNav.vue'
import SkeletonGrid from '../components/SkeletonGrid.vue'
import ErrorMessage from '../components/ErrorMessage.vue'
import { categories } from '../data/categories'
import { useProducts } from '../composables/useProducts'
import { useFavorites } from '../composables/useFavorites'
import { filterProducts, getPriceRange, sortProducts, paginate, sortOptions } from '../utils/productUtils'
import { pluralize } from '../utils/format'

const route = useRoute()
const router = useRouter()
const { products, loading, error, reload } = useProducts()
const { ids: favoriteIds, count: favoritesCount } = useFavorites()

/* ---------- Состояние фильтров хранится в адресе страницы ---------- */

const defaults = {
  query: '',
  category: 'all',
  sort: 'default',
  priceFrom: '',
  priceTo: '',
  onlyAvailable: false,
  onlyFavorites: false,
  page: 1,
}

// Читаем query-параметры и проверяем каждый (адрес могут написать вручную)
function stateFromQuery(query) {
  const first = (value) => (Array.isArray(value) ? value[0] : value)
  const category = first(query.category)
  const sort = first(query.sort)
  const from = first(query.from)
  const to = first(query.to)
  const validPrice = (value) => (value !== undefined && value !== '' && Number(value) >= 0 ? String(Number(value)) : '')
  return {
    query: String(first(query.q) ?? '').slice(0, 60),
    category: categories.some((item) => item.value === category) ? category : 'all',
    sort: sortOptions.some((option) => option.value === sort) ? sort : 'default',
    priceFrom: validPrice(from),
    priceTo: validPrice(to),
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
  if (state.priceFrom !== '' && state.priceFrom !== null && state.priceFrom !== undefined) query.from = String(state.priceFrom)
  if (state.priceTo !== '' && state.priceTo !== null && state.priceTo !== undefined) query.to = String(state.priceTo)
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
const priceFrom = filterModel('priceFrom')
const priceTo = filterModel('priceTo')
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
    priceFrom: state.priceFrom,
    priceTo: state.priceTo,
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

// Подсказка про неверный диапазон цен
const priceHint = computed(() =>
  getPriceRange(state).invalid ? 'Цена «От» больше цены «До» — диапазон не учитывается.' : ''
)

// Размеры картинок для карточек каталога (карточки здесь уже, чем на главной)
const cardSizes = '(max-width: 599px) calc(100vw - 64px), (max-width: 1023px) 45vw, 260px'

// После смены страницы возвращаем читателя к началу списка
const countBox = ref(null)
async function changePage(number) {
  state.page = number
  await nextTick()
  countBox.value?.scrollIntoView({ block: 'start' })
}

function selectCategory(value) {
  Object.assign(state, defaults, { category: value })
}
</script>

<template>
  <BreadcrumbNav :items="[{ label: 'Главная', to: '/' }, { label: 'Каталог' }]" />

  <section class="section">
    <h1>Каталог товаров</h1>
    <p>Ищите букет по названию, выбирайте категорию и сортируйте список — страница обновляется сразу, без перезагрузки.</p>
  </section>

  <section class="catalog-layout">
    <aside class="catalog-filters" aria-label="Фильтры каталога">
      <CatalogControls
        v-model:query="query"
        v-model:category="category"
        v-model:price-from="priceFrom"
        v-model:price-to="priceTo"
        v-model:only-available="onlyAvailable"
        v-model:only-favorites="onlyFavorites"
        :favorites-count="favoritesCount"
        :price-hint="priceHint"
        @reset="resetFilters"
      />
    </aside>

    <section class="catalog-products">
      <div class="catalog-toolbar">
        <h2>Список товаров</h2>
        <div class="form-field catalog-sort">
          <label for="sort-select">Сортировка</label>
          <select id="sort-select" name="sort" v-model="sort">
            <option v-for="option in sortOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>
      </div>

      <SkeletonGrid v-if="loading" :count="6" />
      <ErrorMessage v-else-if="error" :message="error" @retry="reload" />
      <template v-else>
        <p ref="countBox" class="catalog-count" id="catalog-count" role="status" aria-live="polite">{{ foundText }}</p>

        <CatalogEmptyState
          v-if="sorted.length === 0"
          :query="state.query"
          @reset="resetFilters"
          @select-category="selectCategory"
        />
        <ProductList v-else id="catalog-grid" :products="pageData.items" :sizes="cardSizes" />

        <PaginationNav :page="pageData.current" :total-pages="pageData.totalPages" @update:page="changePage" />
      </template>
    </section>
  </section>
</template>
