<script setup>
defineProps({ modelValue: { type: String, default: '' } })
const emit = defineEmits(['update:modelValue'])
</script>
<template>
  <label>Поиск по названию<input type="search" :value="modelValue" placeholder="Например, весенний" @input="emit('update:modelValue', $event.target.value)"></label>
</template>
