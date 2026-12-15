<script setup>
defineProps({
  title: { type: String, required: true },
  text: { type: String, default: '' },
})
</script>

<template>
  <div class="empty-state">
    <h2 class="empty-state__title">{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
    <div class="empty-state__actions">
      <slot />
    </div>
  </div>
</template>
