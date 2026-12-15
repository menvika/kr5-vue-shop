<script setup>
import { nextTick, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAddedFlash } from '../composables/useAddedFlash'
import { useCart } from '../composables/useCart'
import { useFavorites } from '../composables/useFavorites'
import { useProductDialog } from '../composables/useProductDialog'
import { useToast } from '../composables/useToast'
import { getCategoryLabel } from '../data/categories'
import { formatPrice, formatRating } from '../utils/format'
import { getFallbackSrc } from '../utils/image'

// Модальное окно «Подробнее» на встроенном <dialog>: оно само держит фокус внутри,
// закрывается по Esc и возвращает фокус на кнопку, которая его открыла.
const route = useRoute()
const { product, closeProduct } = useProductDialog()
const { addToCart } = useCart()
const { isFavorite, toggleFavorite } = useFavorites()
const { showToast } = useToast()
const { added, flash } = useAddedFlash()

const dialog = ref(null)

watch(product, async (value) => {
  const element = dialog.value
  if (!element) return
  if (value && !element.open) {
    await nextTick()
    if (typeof element.showModal === 'function') element.showModal()
    else element.setAttribute('open', '') // запасной вариант для старых браузеров
  } else if (!value && element.open) {
    element.close()
  }
})

// Переход на другую страницу (в том числе кнопкой «назад») закрывает окно
watch(
  () => route.fullPath,
  () => closeProduct()
)

// Событие close срабатывает и по Esc, и по кнопке «×», и по клику на фон
function onClose() {
  closeProduct()
}

// Клик по тёмному фону (сам <dialog>, а не его содержимое) закрывает окно
function onDialogClick(event) {
  if (event.target === dialog.value) dialog.value.close()
}

function onAdd() {
  addToCart(product.value.id)
  showToast(`«${product.value.title}» добавлен в корзину`)
  flash()
}

function onToggleFavorite() {
  const added = toggleFavorite(product.value.id)
  showToast(added ? `«${product.value.title}» в избранном` : `«${product.value.title}» убран из избранного`)
}
</script>

<template>
  <dialog ref="dialog" class="product-dialog" aria-labelledby="product-dialog-title" @close="onClose" @click="onDialogClick">
    <div v-if="product" class="product-dialog__body">
      <button class="dialog-close" type="button" aria-label="Закрыть" @click="dialog.close()">×</button>
      <img class="product-dialog__image" :src="getFallbackSrc(product)" :alt="product.title" />
      <div class="product-dialog__content">
        <p class="dialog-eyebrow">{{ getCategoryLabel(product.category) }}</p>
        <h2 id="product-dialog-title">{{ product.title }}</h2>
        <p class="product-dialog__rating">{{ formatRating(product) }}</p>
        <p>{{ product.description }}</p>
        <p class="product-page__stock" :class="{ 'is-out': !product.isAvailable }">
          {{ product.isAvailable ? 'В наличии' : 'Нет в наличии' }}
        </p>
        <div class="product-dialog__meta">
          <strong>{{ formatPrice(product.price) }}</strong>
          <div class="product-dialog__actions">
            <RouterLink class="button button--outline" :to="`/catalog/${product.id}`">Страница товара</RouterLink>
            <button
              class="favorite-button favorite-button--inline"
              :class="{ 'is-active': isFavorite(product.id) }"
              type="button"
              :aria-pressed="isFavorite(product.id)"
              :aria-label="`В избранное: ${product.title}`"
              @click="onToggleFavorite"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-heart"></use></svg>
            </button>
            <button
              class="cart-button"
              :class="{ 'is-added': added }"
              type="button"
              :disabled="!product.isAvailable"
              :aria-label="product.isAvailable ? `Добавить в корзину: ${product.title}` : 'Нет в наличии'"
              @click="onAdd"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-cart"></use></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </dialog>
</template>
