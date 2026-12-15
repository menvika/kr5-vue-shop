<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SkeletonGrid from '../components/SkeletonGrid.vue'
import ErrorMessage from '../components/ErrorMessage.vue'
import EmptyState from '../components/EmptyState.vue'
import ProductPicture from '../components/ProductPicture.vue'
import { useProducts } from '../composables/useProducts'
import { useCart } from '../composables/useCart'
import { useToast } from '../composables/useToast'
import { promoCodes } from '../data/promoCodes'
import { calculateTotals, getTotalCount } from '../utils/cartUtils'
import { formatPrice, pluralize } from '../utils/format'

const { products, loading, error, reload } = useProducts()
const { items, promoCode, changeQuantity, removeFromCart, clearCart, applyPromo, removePromo } = useCart()
const { showToast } = useToast()

// В корзине хранятся только id и количество, а данные товара берём из API
const lines = computed(() =>
  items.value
    .map((item) => ({ product: products.value.find((product) => product.id === item.id), qty: item.qty }))
    .filter((line) => line.product)
)

const totals = computed(() => calculateTotals(lines.value, promoCode.value))
const totalCount = computed(() => getTotalCount(lines.value))

const promoInput = ref('')
const promoMessage = ref({ text: '', ok: true })

function onApplyPromo() {
  const result = applyPromo(promoInput.value, totals.value.subtotal)
  promoMessage.value = { text: result.message, ok: result.ok }
  if (result.ok) promoInput.value = ''
}

function onRemovePromo() {
  removePromo()
  promoMessage.value = { text: 'Промокод удалён', ok: true }
}

function onRemove(product) {
  removeFromCart(product.id)
  showToast(`«${product.title}» удалён из корзины`)
}

// Очистка в два шага вместо confirm()
const confirmClear = ref(false)
let clearTimer = null

function onClear() {
  if (confirmClear.value) {
    clearTimeout(clearTimer)
    confirmClear.value = false
    clearCart()
    showToast('Корзина очищена')
    return
  }
  confirmClear.value = true
  clearTimer = setTimeout(() => {
    confirmClear.value = false
  }, 3000)
}
</script>

<template>
  <section class="section cart-page">
    <h1>Корзина</h1>

    <SkeletonGrid v-if="loading" :count="2" />
    <ErrorMessage v-else-if="error" :message="error" @retry="reload" />

    <EmptyState v-else-if="lines.length === 0" title="Корзина пуста" text="Добавьте букеты из каталога — они появятся здесь.">
      <RouterLink class="button" to="/catalog">Перейти в каталог</RouterLink>
    </EmptyState>

    <div v-else class="cart-layout">
      <ul class="cart-list" aria-label="Товары в корзине">
        <li v-for="line in lines" :key="line.product.id" class="cart-item">
          <RouterLink :to="`/catalog/${line.product.id}`" class="cart-item__image" tabindex="-1" aria-hidden="true">
            <ProductPicture :product="line.product" sizes="88px" />
          </RouterLink>

          <div class="cart-item__info">
            <h3 class="cart-item__title">
              <RouterLink :to="`/catalog/${line.product.id}`">{{ line.product.title }}</RouterLink>
            </h3>
            <p class="cart-item__price">{{ formatPrice(line.product.price) }} за шт.</p>
          </div>

          <div class="qty" role="group" :aria-label="`Количество: ${line.product.title}`">
            <button type="button" class="qty__button" :aria-label="`Уменьшить количество: ${line.product.title}`" @click="changeQuantity(line.product.id, -1)">−</button>
            <output class="qty__value">{{ line.qty }}</output>
            <button type="button" class="qty__button" :aria-label="`Увеличить количество: ${line.product.title}`" @click="changeQuantity(line.product.id, 1)">+</button>
          </div>

          <strong class="cart-item__sum">{{ formatPrice(line.product.price * line.qty) }}</strong>
          <button type="button" class="link-button" :aria-label="`Удалить из корзины: ${line.product.title}`" @click="onRemove(line.product)">Удалить</button>
        </li>
      </ul>

      <aside class="cart-summary" aria-label="Итого">
        <h2>Ваш заказ</h2>
        <dl class="cart-summary__rows">
          <div><dt>Товаров</dt><dd>{{ totalCount }} {{ pluralize(totalCount, ['товар', 'товара', 'товаров']) }}</dd></div>
          <div><dt>Сумма</dt><dd>{{ formatPrice(totals.subtotal) }}</dd></div>
          <div v-if="totals.discount > 0"><dt>Скидка ({{ promoCode }})</dt><dd>−{{ formatPrice(totals.discount) }}</dd></div>
          <div class="cart-summary__total"><dt>Итого</dt><dd>{{ formatPrice(totals.total) }}</dd></div>
        </dl>

        <form class="promo-form" @submit.prevent="onApplyPromo">
          <label for="promo-input">Промокод</label>
          <div class="promo-form__row">
            <input id="promo-input" v-model="promoInput" type="text" autocomplete="off" maxlength="20" placeholder="SPRING10" />
            <button class="button" type="submit">Применить</button>
          </div>
          <p class="promo-form__hint">Попробуйте SPRING10 или FLOWERS500 (от 5000 руб.).</p>
          <p class="promo-form__message" :class="{ 'is-error': !promoMessage.ok }" role="status" aria-live="polite">
            {{ totals.note || promoMessage.text }}
          </p>
          <p v-if="promoCode" class="promo-form__applied">
            Промокод {{ promoCode }}: {{ promoCodes[promoCode].label }}
            <button type="button" class="link-button" @click="onRemovePromo">Убрать</button>
          </p>
        </form>

        <div class="cart-summary__actions">
          <RouterLink class="button" to="/order">Оформить заявку</RouterLink>
          <button class="button button--outline" type="button" @click="onClear">
            {{ confirmClear ? 'Нажмите ещё раз, чтобы очистить' : 'Очистить корзину' }}
          </button>
        </div>
      </aside>
    </div>
  </section>
</template>
