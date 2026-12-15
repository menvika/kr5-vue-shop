<script setup>
import { computed } from 'vue'

const props = defineProps({
  product: { type: Object, required: true },
  sizes: { type: String, default: '(max-width: 599px) calc(100vw - 64px), (max-width: 1023px) 45vw, 330px' },
  eager: { type: Boolean, default: false },
})

const base = import.meta.env.BASE_URL

// Из массива ширин собираем srcset: «fl1-400.webp 400w, fl1-640.webp 640w, ...»
function toSrcset(ext) {
  const { name, widths } = props.product.image
  return widths.map((width) => `${base}images/${name}-${width}.${ext} ${width}w`).join(', ')
}

const webpSrcset = computed(() => toSrcset('webp'))
const jpgSrcset = computed(() => toSrcset('jpg'))
const fallbackSrc = computed(() => {
  const { name, widths } = props.product.image
  const width = widths.includes(640) ? 640 : widths[widths.length - 1]
  return `${base}images/${name}-${width}.jpg`
})
</script>

<template>
  <picture>
    <source type="image/webp" :srcset="webpSrcset" :sizes="sizes" />
    <img
      :src="fallbackSrc"
      :srcset="jpgSrcset"
      :sizes="sizes"
      :alt="product.title"
      :width="product.image.width"
      :height="product.image.height"
      :loading="eager ? 'eager' : 'lazy'"
    />
  </picture>
</template>
