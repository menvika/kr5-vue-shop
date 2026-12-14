<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import CatalogState from '../components/CatalogState.vue'
import { products, lines, count, total, price, clearCart } from '../store/shop'
import { readSaved, save } from '../utils/storage'
import { validateOrder, submitOrder } from '../utils/order'

const route = useRoute()
const blank = { name: '', email: '', phone: '', selection: '', comment: '', consent: false }
const form = reactive({ ...blank })
const saved = readSaved('draft', {})
for (const key of Object.keys(blank)) {
  if (key !== 'consent' && typeof saved[key] === 'string') form[key] = saved[key]
}
if (route.query.from === 'cart') form.selection = 'cart'
else if (typeof route.query.product === 'string') form.selection = route.query.product
watch(form, () => {
  const { consent, ...draft } = form
  save('draft', Object.values(draft).some(Boolean) ? draft : null)
}, { flush: 'sync' })
const available = computed(() => products.value.filter(p => p.isAvailable))
const chosen = computed(() => available.value.find(p => String(p.id) === form.selection))
const cartOrder = computed(() => form.selection === 'cart' && lines.value.length > 0)
const errors = computed(() => validateOrder(form, Boolean(chosen.value || cartOrder.value)))
const attempted = ref(false)
const sending = ref(false)
const receipt = ref(null)
let active = true
onBeforeUnmount(() => { active = false })
const fields = [
  { key: 'name', label: 'Имя', type: 'text', auto: 'given-name' },
  { key: 'email', label: 'E-mail', type: 'email', auto: 'email' },
  { key: 'phone', label: 'Телефон', type: 'tel', auto: 'tel' }
]
async function submit() {
  if (sending.value) return
  attempted.value = true
  const firstError = Object.keys(errors.value)[0]
  if (firstError) {
    await nextTick()
    document.getElementById(firstError)?.focus()
    return
  }
  const fromCart = cartOrder.value
  const summary = {
    name: form.name.trim(),
    items: fromCart ? lines.value.map(({ product, quantity }) => product.title + ' × ' + quantity) : [chosen.value.title],
    amount: fromCart ? total.value : chosen.value.price
  }
  sending.value = true
  await submitOrder()
  if (!active) return
  receipt.value = summary
  if (fromCart) clearCart()
  Object.assign(form, blank)
  save('draft', null)
  attempted.value = false
  sending.value = false
}
</script>
<template>
  <h1>Заявка на букет</h1>
  <CatalogState>
    <section v-if="receipt" class="panel" role="status"><h2>Заявка подготовлена</h2>
      <p>{{ receipt.name }}, вы выбрали:</p><ul><li v-for="item in receipt.items" :key="item">{{ item }}</li></ul>
      <p><strong>Итого {{ price(receipt.amount) }}</strong></p><p>Учебная заявка. Данные обработаны в вашем браузере.</p>
      <RouterLink class="button" to="/catalog">Вернуться в каталог</RouterLink>
    </section>
    <div v-else class="columns"><form class="orderform" novalidate @submit.prevent="submit">
      <fieldset :disabled="sending"><legend>Данные для заявки</legend>
        <label v-for="field in fields" :key="field.key">{{ field.label }}
          <input :id="field.key" v-model="form[field.key]" :type="field.type" :autocomplete="field.auto" required :aria-invalid="attempted && !!errors[field.key]" :aria-describedby="attempted && errors[field.key] ? field.key + '-error' : undefined">
          <small v-if="attempted && errors[field.key]" :id="field.key + '-error'">{{ errors[field.key] }}</small>
        </label>
        <label>Выбранный товар<select id="selection" v-model="form.selection" required :aria-invalid="attempted && !!errors.selection" :aria-describedby="attempted && errors.selection ? 'selection-error' : undefined">
          <option value="">Выберите букет</option><option v-if="lines.length" value="cart">Заказ из корзины ({{ count }} шт.)</option>
          <option v-for="p in available" :key="p.id" :value="String(p.id)">{{ p.title }}</option></select>
          <small v-if="attempted && errors.selection" id="selection-error">{{ errors.selection }}</small>
        </label>
        <label>Комментарий
          <textarea id="comment" v-model="form.comment" rows="3" maxlength="300" placeholder="Например, пожелания к упаковке" :aria-invalid="attempted && !!errors.comment" :aria-describedby="attempted && errors.comment ? 'comment-error' : undefined"></textarea>
          <small v-if="attempted && errors.comment" id="comment-error">{{ errors.comment }}</small>
          <span class="muted small">{{ form.comment.length }} / 300</span>
        </label>
        <label class="check"><input id="consent" v-model="form.consent" type="checkbox" required :aria-invalid="attempted && !!errors.consent" :aria-describedby="attempted && errors.consent ? 'consent-error' : undefined">Согласен на обработку персональных данных</label>
        <small v-if="attempted && errors.consent" id="consent-error">{{ errors.consent }}</small>
        <button type="submit">{{ sending ? 'Готовим заявку…' : 'Отправить заявку' }}</button>
      </fieldset>
    </form><aside class="panel"><h2>Состав заявки</h2>
      <template v-if="cartOrder"><p v-for="line in lines" :key="line.product.id">{{ line.product.title }} × {{ line.quantity }}</p><div class="total"><b>Итого</b><strong>{{ price(total) }}</strong></div></template>
      <template v-else-if="chosen"><p>{{ chosen.title }}</p><strong>{{ price(chosen.price) }}</strong></template>
      <p v-else>Выберите товар в форме или перейдите сюда из корзины.</p><p class="muted small">Учебный магазин. Отправка имитируется в браузере.</p>
    </aside></div>
  </CatalogState>
</template>
