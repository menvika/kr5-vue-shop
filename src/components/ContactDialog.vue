<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import AgreementField from './AgreementField.vue'
import FormField from './FormField.vue'
import { validateContactForm, todayIso, MAX_COMMENT } from '../utils/formValidation'

// Окно обратной связи на встроенном <dialog>. Родитель управляет им через v-model:open.
const open = defineModel('open', { type: Boolean, default: false })

const SEND_DELAY_MS = 900 // имитация ожидания ответа сервера

const dialog = ref(null)
const successBox = ref(null)

const emptyForm = () => ({ name: '', email: '', phone: '', date: '', comment: '', agreement: false })
const form = reactive(emptyForm())
const touched = reactive({})
const submitted = ref(false)
const sending = ref(false)
const success = ref(false)
const minDate = todayIso()

function resetDialog() {
  Object.assign(form, emptyForm())
  for (const key of Object.keys(touched)) delete touched[key]
  submitted.value = false
  success.value = false
}

watch(open, async (value) => {
  const element = dialog.value
  if (!element) return
  if (value && !element.open) {
    resetDialog() // как в КР №4: при каждом открытии форма чистая
    await nextTick()
    if (typeof element.showModal === 'function') element.showModal()
    else element.setAttribute('open', '')
  } else if (!value && element.open) {
    element.close()
  }
})

// close приходит и по Esc, и по кнопке «×», и по клику на фон
function onClose() {
  open.value = false
  success.value = false
}

function onDialogClick(event) {
  if (event.target === dialog.value) dialog.value.close()
}

const errors = computed(() => validateContactForm(form))
const visibleErrors = computed(() => {
  const shown = {}
  for (const [field, message] of Object.entries(errors.value)) {
    if (submitted.value || touched[field]) shown[field] = message
  }
  return shown
})

function markTouched(field) {
  touched[field] = true
}

async function onSubmit() {
  submitted.value = true
  success.value = false
  const [firstInvalid] = Object.keys(errors.value)
  if (firstInvalid) {
    await nextTick()
    document.getElementById(`contact-${firstInvalid}`)?.focus()
    return
  }

  sending.value = true
  await new Promise((resolve) => setTimeout(resolve, SEND_DELAY_MS))
  sending.value = false

  Object.assign(form, emptyForm())
  for (const key of Object.keys(touched)) delete touched[key]
  submitted.value = false
  success.value = true
  await nextTick()
  successBox.value?.focus()
}
</script>

<template>
  <dialog ref="dialog" class="order-dialog" id="contact-order-dialog" aria-labelledby="contact-order-dialog-title" @close="onClose" @click="onDialogClick">
    <div class="order-dialog__body">
      <button class="dialog-close" type="button" aria-label="Закрыть" @click="dialog.close()">×</button>

      <p class="dialog-eyebrow">Обратная связь</p>
      <h2 id="contact-order-dialog-title">Оставить заявку</h2>
      <p class="order-dialog__lead">Заполните форму — ответим по указанному телефону или почте.</p>

      <form class="order-form" id="contact-order-form" action="#" method="post" novalidate @submit.prevent="onSubmit">
        <FormField id="contact-name" v-model="form.name" label="Имя" autocomplete="given-name" placeholder="Введите ваше имя" :error="visibleErrors.name" @blur="markTouched('name')" />
        <FormField id="contact-email" v-model="form.email" type="email" label="E-mail" autocomplete="email" placeholder="example@mail.ru" :error="visibleErrors.email" @blur="markTouched('email')" />
        <FormField id="contact-phone" v-model="form.phone" type="tel" label="Телефон" autocomplete="tel" placeholder="+7 900 000-00-00" :error="visibleErrors.phone" @blur="markTouched('phone')" />
        <FormField id="contact-date" v-model="form.date" type="date" label="Дата связи" :min="minDate" :error="visibleErrors.date" @blur="markTouched('date')" />
        <FormField
          id="contact-comment"
          v-model="form.comment"
          type="textarea"
          label="Комментарий"
          placeholder="Укажите дополнительную информацию"
          :counter="`${form.comment.length} / ${MAX_COMMENT}`"
          :counter-error="form.comment.length > MAX_COMMENT"
          :error="visibleErrors.comment"
          @blur="markTouched('comment')"
        />
        <AgreementField id="contact-agreement" v-model="form.agreement" label="Я согласен на обработку данных" :required="false" :error="visibleErrors.agreement" @blur="markTouched('agreement')" />

        <div class="form-actions">
          <button type="submit" class="button" :disabled="sending">{{ sending ? 'Отправляем…' : 'Отправить заявку' }}</button>
        </div>
      </form>

      <div v-if="success" ref="successBox" id="success-message" class="success-message" role="status" tabindex="-1">
        <strong>Заявка успешно отправлена!</strong>
        <p>Спасибо! Мы свяжемся с вами в ближайшее время.</p>
      </div>
    </div>
  </dialog>
</template>
