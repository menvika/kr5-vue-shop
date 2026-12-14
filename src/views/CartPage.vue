<script setup>
import { ref } from 'vue'
import CatalogState from '../components/CatalogState.vue'
import { lines, count, setQuantity, subtotal, discount, total, price, promo } from '../store/shop'
const code = ref(promo.value)
const message = ref('')
function applyPromo() {
  const value = code.value.trim().toUpperCase()
  if (value && !['SPRING10', 'FLOWERS500'].includes(value)) {
    message.value = 'Такого промокода нет.'
    return
  }
  promo.value = value
  code.value = value
  message.value = value ? 'Промокод сохранён.' : 'Промокод снят.'
}
</script>
<template>
  <h1>Корзина</h1>
  <CatalogState>
    <div v-if="lines.length" class="columns"><div>
      <article v-for="{ product, quantity } in lines" :key="product.id" class="cartline">
        <RouterLink :to="'/catalog/' + product.id"><img :src="product.image" :alt="product.title"></RouterLink>
        <div><h3><RouterLink :to="'/catalog/' + product.id">{{ product.title }}</RouterLink></h3><p class="muted">{{ price(product.price) }} за букет</p>
          <div class="stepper"><button :disabled="quantity <= 1" :aria-label="'Уменьшить количество: ' + product.title" @click="setQuantity(product.id, quantity - 1)">−</button><span>{{ quantity }}</span><button :disabled="quantity >= 99" :aria-label="'Увеличить количество: ' + product.title" @click="setQuantity(product.id, quantity + 1)">+</button></div>
          <button class="linkbtn" @click="setQuantity(product.id, 0)">Удалить</button>
        </div><strong>{{ price(quantity * product.price) }}</strong>
      </article>
    </div><aside class="panel"><h2>Ваш заказ</h2>
      <dl><div><dt>Букетов</dt><dd>{{ count }}</dd></div><div><dt>Стоимость</dt><dd>{{ price(subtotal) }}</dd></div><div><dt>Скидка</dt><dd>−{{ price(discount) }}</dd></div></dl>
      <form class="promo" @submit.prevent="applyPromo"><label>Промокод<input v-model="code" placeholder="Введите код"></label><button class="secondary">Применить</button></form>
      <p v-if="message" role="status">{{ message }}</p>
      <p v-if="promo" class="small">Код {{ promo }}<span v-if="promo === 'FLOWERS500' && subtotal < 5000"> действует при сумме от 5 000 ₽</span></p>
      <div class="total"><b>Итого</b><strong>{{ price(total) }}</strong></div>
      <RouterLink class="button" to="/order?from=cart">Оформить заявку →</RouterLink>
    </aside></div>
    <div v-else class="panel"><h2>Корзина пуста</h2><p>Выберите букет в каталоге, чтобы оформить заявку.</p><RouterLink to="/catalog" class="button">Перейти в каталог</RouterLink></div>
  </CatalogState>
</template>
