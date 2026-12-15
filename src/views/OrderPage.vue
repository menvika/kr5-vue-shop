<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AgreementField from '../components/AgreementField.vue'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import ErrorMessage from '../components/ErrorMessage.vue'
import FormField from '../components/FormField.vue'
import { useProducts } from '../composables/useProducts'
import { useCart, MAX_QTY } from '../composables/useCart'
import { submitOrder } from '../api/ordersApi'
import { calculateTotals } from '../utils/cartUtils'
import { validateOrderForm, todayIso, MAX_COMMENT } from '../utils/formValidation'
import { readStorage, writeStorage, removeStorage } from '../utils/storage'
import { formatPrice } from '../utils/format'

const route = useRoute()
const { products, loading, error, reload } = useProducts()
const { items, promoCode, clearCart } = useCart()

const DRAFT_KEY = 'kr5-order-draft'
const minDate = todayIso() // нельзя выбрать дату в прошлом

/* ---------- Данные формы ---------- */

const emptyForm = () => ({
  name: '',
  phone: '',
  email: '',
  product: '',
  quantity: 1,
  date: '',
  delivery: 'courier', // courier | pickup
  address: '',
  comment: '',
  agreement: false,
})
const form = reactive(emptyForm())

const touched = reactive({}) // поля, из которых пользователь уже уходил
const submitted = ref(false) // нажималась ли «Отправить»
const sending = ref(false)
const result = ref(null) // данные успешной заявки
const draftRestored = ref(false)
const submitError = ref('')

const fieldIds = {
  name: 'order-name',
  phone: 'order-phone',
  email: 'order-email',
  product: 'order-product',
  quantity: 'order-qty',
  date: 'order-date',
  address: 'order-address',
  comment: 'order-comment',
  agreement: 'order-agreement',
}
const fieldLabels = {
  name: 'Имя',
  phone: 'Телефон',
  email: 'E-mail',
  product: 'Букет',
  quantity: 'Количество',
  date: 'Дата доставки',
  address: 'Адрес',
  comment: 'Комментарий',
  agreement: 'Согласие',
}

/* ---------- Черновик в localStorage ---------- */

// Данные из хранилища проверяем по типам, как любые недоверенные
function restoreDraft() {
  const draft = readStorage(DRAFT_KEY, null)
  if (!draft || typeof draft !== 'object') return

  const base = emptyForm()
  for (const key of ['name', 'phone', 'email', 'product', 'date', 'address', 'comment']) {
    if (typeof draft[key] === 'string') base[key] = draft[key].slice(0, key === 'comment' ? 1000 : 100)
  }
  if (Number.isInteger(draft.quantity)) base.quantity = Math.min(Math.max(draft.quantity, 1), MAX_QTY)
  if (draft.delivery === 'courier' || draft.delivery === 'pickup') base.delivery = draft.delivery
  if (typeof draft.agreement === 'boolean') base.agreement = draft.agreement

  Object.assign(form, base)
  draftRestored.value = JSON.stringify(base) !== JSON.stringify(emptyForm())
}
restoreDraft()

watch(
  form,
  (value) => {
    if (JSON.stringify(value) === JSON.stringify(emptyForm())) removeStorage(DRAFT_KEY)
    else writeStorage(DRAFT_KEY, value)
  },
  { deep: true }
)

/* ---------- Состав заказа: корзина или один букет из формы ---------- */

const cartLines = computed(() =>
  items.value
    .map((item) => ({ product: products.value.find((product) => product.id === item.id), qty: item.qty }))
    .filter((line) => line.product)
)
const fromCart = computed(() => cartLines.value.length > 0)

const selectedProduct = computed(() => products.value.find((product) => String(product.id) === String(form.product)))

const orderLines = computed(() => {
  if (fromCart.value) return cartLines.value
  if (selectedProduct.value) return [{ product: selectedProduct.value, qty: Number(form.quantity) || 1 }]
  return []
})
const totals = computed(() => calculateTotals(orderLines.value, fromCart.value ? promoCode.value : ''))

// Предвыбор букета из ссылки /order?product=3 (когда товары загрузятся)
watch(
  products,
  (list) => {
    const wanted = String(route.query.product ?? '')
    if (wanted && !form.product && list.some((product) => String(product.id) === wanted)) {
      form.product = wanted
    }
  },
  { immediate: true }
)

/* ---------- Валидация ---------- */

const errors = computed(() => validateOrderForm(form, { products: products.value, requireProduct: !fromCart.value }))

// Ошибка поля показывается после ухода из поля или после нажатия «Отправить»
const visibleErrors = computed(() => {
  const shown = {}
  for (const [field, message] of Object.entries(errors.value)) {
    if (submitted.value || touched[field]) shown[field] = message
  }
  return shown
})

const errorList = computed(() =>
  submitted.value ? Object.entries(errors.value).map(([field, message]) => ({ field, message })) : []
)

function markTouched(field) {
  touched[field] = true
}

function focusField(field) {
  document.getElementById(fieldIds[field])?.focus()
}

/* ---------- Отправка ---------- */

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
}

async function onSubmit() {
  submitted.value = true
  submitError.value = ''
  const [firstInvalid] = Object.keys(errors.value)
  if (firstInvalid) {
    await nextTick()
    focusField(firstInvalid)
    return
  }

  sending.value = true
  try {
    const lines = orderLines.value.map((line) => ({ title: line.product.title, qty: line.qty, sum: line.product.price * line.qty }))
    const delivery = form.delivery === 'pickup' ? 'Самовывоз из шоу-рума' : `Курьером: ${form.address.trim()}`
    const { orderNumber } = await submitOrder({
      customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
      lines,
      delivery: form.delivery,
      address: form.delivery === 'courier' ? form.address.trim() : '',
      date: form.date,
      comment: form.comment.trim(),
    })

    result.value = {
      number: orderNumber,
      name: form.name.trim(),
      phone: form.phone.trim(),
      lines,
      discount: totals.value.discount,
      promo: fromCart.value ? promoCode.value : '',
      total: totals.value.total,
      deliveryText: `${delivery}. Дата: ${formatDate(form.date)}.`,
    }
    if (fromCart.value) clearCart()
    resetForm()
  } catch (err) {
    submitError.value = err.message || 'Не удалось отправить заявку'
  } finally {
    sending.value = false
  }
}

function resetForm() {
  Object.assign(form, emptyForm())
  for (const key of Object.keys(touched)) delete touched[key]
  submitted.value = false
  submitError.value = ''
  draftRestored.value = false
  removeStorage(DRAFT_KEY)
}

async function newOrder() {
  result.value = null
  await nextTick()
  document.getElementById('order-name')?.focus()
}
</script>

<template>
  <BreadcrumbNav :items="[{ label: 'Главная', to: '/' }, { label: 'Оформление заявки' }]" />

  <section class="order-page">
    <h1>Оформление заявки</h1>

    <!-- Успех -->
    <section v-if="result" class="order-result" id="order-result" role="status" tabindex="-1" aria-live="polite">
      <h2 class="order-result__title">Заявка подготовлена</h2>
      <p>
        Спасибо, {{ result.name }}! Номер заявки: {{ result.number }}. Мы свяжемся с вами по телефону
        {{ result.phone }} для подтверждения.
      </p>
      <h3 class="order-result__subtitle">Состав заказа</h3>
      <ul class="order-result__list">
        <li v-for="line in result.lines" :key="line.title">{{ line.title }} × {{ line.qty }} — {{ formatPrice(line.sum) }}</li>
      </ul>
      <p v-if="result.discount > 0">Скидка по промокоду {{ result.promo }}: −{{ formatPrice(result.discount) }}</p>
      <p v-else class="visually-hidden">Скидка не применялась</p>
      <p class="order-result__total">Итого: {{ formatPrice(result.total) }}</p>
      <p>{{ result.deliveryText }}</p>
      <div class="order-result__actions">
        <RouterLink class="button" to="/catalog">В каталог</RouterLink>
        <button class="button button--outline" type="button" @click="newOrder">Оформить ещё одну заявку</button>
      </div>
    </section>

    <template v-else>
      <p>
        Заполните форму — мы подтвердим заказ по телефону. Обязательные поля отмечены звёздочкой
        <span class="required-mark" aria-hidden="true">*</span>.
      </p>

      <ErrorMessage v-if="error" :message="error" @retry="reload" />

      <p v-if="draftRestored" class="notice" role="status">
        Мы восстановили черновик заявки. Кнопка «Очистить форму» удалит его.
      </p>

      <!-- Сводка ошибок -->
      <div v-if="errorList.length > 0" class="form-errors" id="order-errors" role="alert" tabindex="-1">
        <p class="form-errors__title">Проверьте форму: {{ errorList.length }} {{ errorList.length === 1 ? 'ошибка' : errorList.length < 5 ? 'ошибки' : 'ошибок' }}</p>
        <ul class="form-errors__list">
          <li v-for="item in errorList" :key="item.field">
            <a :href="`#${fieldIds[item.field]}`" @click.prevent="focusField(item.field)">{{ fieldLabels[item.field] }}: {{ item.message }}</a>
          </li>
        </ul>
      </div>
      <p v-if="submitError" class="form-errors" role="alert">{{ submitError }}</p>

      <form class="order-form order-form-page" id="order-form" action="#" method="post" novalidate @submit.prevent="onSubmit" @reset.prevent="resetForm">
        <fieldset>
          <legend>Контактные данные</legend>
          <div class="form-grid">
            <FormField id="order-name" v-model="form.name" label="Имя" required autocomplete="name" placeholder="Как к вам обращаться" :error="visibleErrors.name" @blur="markTouched('name')" />
            <FormField id="order-phone" v-model="form.phone" type="tel" label="Телефон" required autocomplete="tel" placeholder="+7 900 000-00-00" :error="visibleErrors.phone" @blur="markTouched('phone')" />
            <FormField id="order-email" v-model="form.email" type="email" label="E-mail" full autocomplete="email" placeholder="example@mail.ru" :error="visibleErrors.email" @blur="markTouched('email')" />
          </div>
        </fieldset>

        <fieldset>
          <legend>Заказ</legend>

          <!-- Если в корзине есть товары, заказ оформляется по ним -->
          <div v-if="fromCart" class="order-cart-box" id="order-cart-box">
            <h2 class="order-cart-box__title">Состав заказа из корзины</h2>
            <ul id="order-cart-list">
              <li v-for="line in cartLines" :key="line.product.id">{{ line.product.title }} × {{ line.qty }} — {{ formatPrice(line.product.price * line.qty) }}</li>
            </ul>
            <p class="order-cart-box__total" id="order-cart-total">
              Итого: {{ formatPrice(totals.total) }}<template v-if="totals.discount > 0"> (скидка {{ formatPrice(totals.discount) }})</template>
            </p>
            <p><RouterLink to="/cart">Изменить состав корзины</RouterLink></p>
          </div>

          <div v-else class="form-grid" id="order-single-box">
            <FormField id="order-product" v-model="form.product" type="select" label="Букет" required full :error="visibleErrors.product" @blur="markTouched('product')">
              <option value="">{{ loading ? 'Загрузка списка…' : 'Выберите букет' }}</option>
              <option v-for="product in products" :key="product.id" :value="String(product.id)" :disabled="!product.isAvailable">
                {{ product.title }} — {{ formatPrice(product.price) }}{{ product.isAvailable ? '' : ' (нет в наличии)' }}
              </option>
            </FormField>
            <FormField id="order-qty" v-model="form.quantity" type="number" label="Количество" required :min="1" :max="MAX_QTY" :error="visibleErrors.quantity" @blur="markTouched('quantity')" />
          </div>

          <div class="form-grid">
            <FormField id="order-date" v-model="form.date" type="date" label="Дата доставки" required :min="minDate" :error="visibleErrors.date" @blur="markTouched('date')" />
          </div>
        </fieldset>

        <fieldset>
          <legend>Получение</legend>
          <div class="form-grid">
            <div class="form-field form-field--full">
              <label class="choice"><input v-model="form.delivery" type="radio" name="delivery" value="courier" /> Курьером по адресу</label>
              <label class="choice"><input v-model="form.delivery" type="radio" name="delivery" value="pickup" /> Самовывоз из шоу-рума</label>
            </div>

            <FormField
              v-if="form.delivery === 'courier'"
              id="order-address"
              v-model="form.address"
              label="Адрес доставки"
              required
              full
              autocomplete="street-address"
              placeholder="Город, улица, дом, квартира"
              :error="visibleErrors.address"
              @blur="markTouched('address')"
            />

            <FormField
              id="order-comment"
              v-model="form.comment"
              type="textarea"
              label="Комментарий к заказу"
              full
              placeholder="Текст открытки, пожелания по времени"
              :counter="`${form.comment.length} / ${MAX_COMMENT}`"
              :counter-error="form.comment.length > MAX_COMMENT"
              :error="visibleErrors.comment"
              @blur="markTouched('comment')"
            />

            <AgreementField id="order-agreement" v-model="form.agreement" full :error="visibleErrors.agreement" @blur="markTouched('agreement')" />
          </div>
        </fieldset>

        <div class="form-actions">
          <button type="submit" class="button" id="order-submit" :disabled="sending">{{ sending ? 'Отправляем…' : 'Отправить заявку' }}</button>
          <button type="reset" class="button button--outline" :disabled="sending">Очистить форму</button>
        </div>
        <div id="order-status" role="status" aria-live="polite">{{ sending ? 'Подготавливаем заявку…' : '' }}</div>
      </form>
    </template>
  </section>
</template>
