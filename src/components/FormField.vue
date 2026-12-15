<script setup>
import { computed } from 'vue'

// Универсальное поле формы с подписью и текстом ошибки.
// Компонентный v-model: defineModel() создаёт связь «родитель <-> поле» одной строкой.
const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'text' }, // text | email | tel | number | date | textarea | select
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  hint: { type: String, default: '' },
  autocomplete: { type: String, default: undefined },
  full: { type: Boolean, default: false }, // поле на всю ширину сетки (form-field--full)
  min: { type: [String, Number], default: undefined },
  max: { type: [String, Number], default: undefined },
  counter: { type: String, default: '' }, // «12 / 300» под полем
  counterError: { type: Boolean, default: false },
})
const emit = defineEmits(['blur'])

const describedBy = computed(() => {
  const ids = []
  if (props.counter) ids.push(`${props.id}-counter`)
  if (props.error) ids.push(`${props.id}-error`)
  else if (props.hint) ids.push(`${props.id}-hint`)
  return ids.join(' ') || undefined
})
</script>

<template>
  <div class="form-field" :class="{ 'form-field--full': full }">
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
      :aria-describedby="describedBy"
      @blur="emit('blur')"
    ></textarea>

    <select
      v-else-if="type === 'select'"
      :id="id"
      v-model="model"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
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
      :min="min"
      :max="max"
      :inputmode="type === 'number' ? 'numeric' : undefined"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      @blur="emit('blur')"
    />

    <small v-if="counter" :id="`${id}-counter`" class="field-counter" :class="{ 'is-error': counterError }">{{ counter }}</small>
    <small v-if="hint && !error" :id="`${id}-hint`" class="field-hint">{{ hint }}</small>
    <small v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</small>
  </div>
</template>
