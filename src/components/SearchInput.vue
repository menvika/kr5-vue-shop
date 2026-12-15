<script setup>
// Компонентный v-model: родитель пишет <SearchInput v-model="query" />,
// а это сокращение для :modelValue="query" @update:modelValue="query = $event"
defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Поиск по названию' },
  placeholder: { type: String, default: 'Например, пионы или роз' },
})
const emit = defineEmits(['update:modelValue'])

function onInput(event) {
  emit('update:modelValue', event.target.value)
}
</script>

<template>
  <div class="form-field">
    <label for="search-input">{{ label }}</label>
    <input
      id="search-input"
      name="q"
      type="search"
      autocomplete="off"
      maxlength="60"
      :value="modelValue"
      :placeholder="placeholder"
      @input="onInput"
    />
  </div>
</template>
