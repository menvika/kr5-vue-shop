<script setup>
// Универсальное поле формы с подписью и текстом ошибки.
// Компонентный v-model: defineModel() создаёт связь «родитель <-> поле» одной строкой.
const model = defineModel({ type: [String, Number], default: '' })

defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' }, // text | email | tel | number | textarea | select
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  hint: { type: String, default: '' },
  autocomplete: { type: String, default: undefined },
})
const emit = defineEmits(['blur'])
</script>

<template>
  <div class="form-field">
    <label :for="id">
      {{ label }}
      <span v-if="required" class="required-mark" aria-hidden="true">*</span>
    </label>

    <textarea
      v-if="type === 'textarea'"
      :id="id"
      rows="4"
      v-model="model"
      :placeholder="placeholder"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? `${id}-error` : hint ? `${id}-hint` : undefined"
      @blur="emit('blur')"
    ></textarea>

    <select
      v-else-if="type === 'select'"
      :id="id"
      v-model="model"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? `${id}-error` : undefined"
      @blur="emit('blur')"
    >
      <slot />
    </select>

    <input
      v-else
      :id="id"
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :inputmode="type === 'number' ? 'numeric' : undefined"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? `${id}-error` : hint ? `${id}-hint` : undefined"
      @blur="emit('blur')"
    />

    <small v-if="hint && !error" :id="`${id}-hint`" class="field-hint">{{ hint }}</small>
    <small v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</small>
  </div>
</template>
