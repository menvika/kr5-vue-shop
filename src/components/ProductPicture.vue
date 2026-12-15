<script setup>
import { computed } from 'vue'
import { getFallbackSrc, getSrcset } from '../utils/image'

const props = defineProps({
  product: { type: Object, required: true },
  sizes: { type: String, default: '100vw' },
  // класс для <img>: product-card__image, product-page__image, cart-item__image
  imageClass: { type: String, default: '' },
  eager: { type: Boolean, default: false },
})

const webpSrcset = computed(() => getSrcset(props.product, 'webp'))
const jpgSrcset = computed(() => getSrcset(props.product, 'jpg'))
const fallbackSrc = computed(() => getFallbackSrc(props.product))
</script>

<template>
  <picture>
    <source type="image/webp" :srcset="webpSrcset" :sizes="sizes" />
    <img
      :class="imageClass || undefined"
      :src="fallbackSrc"
      :srcset="jpgSrcset"
      :sizes="sizes"
      :alt="product.title"
      :width="product.image.width"
      :height="product.image.height"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
    />
  </picture>
</template>
