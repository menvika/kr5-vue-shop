<script setup>
// Чекбокс «Я согласен на обработку данных» с текстом ошибки
const model = defineModel({ type: Boolean, default: false })

defineProps({
  id: { type: String, required: true },
  label: { type: String, default: 'Я согласен на обработку персональных данных' },
  error: { type: String, default: '' },
  required: { type: Boolean, default: true },
  full: { type: Boolean, default: false },
})
const emit = defineEmits(['blur'])
</script>

<template>
  <div class="form-field form-field--checkbox" :class="{ 'form-field--full': full }">
    <label :for="id">
      <input
        :id="id"
        v-model="model"
        name="agreement"
        type="checkbox"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        @blur="emit('blur')"
      />
      <span>{{ label }} <span v-if="required" class="required-mark" aria-hidden="true">*</span></span>
    </label>
    <small v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</small>
  </div>
</template>
