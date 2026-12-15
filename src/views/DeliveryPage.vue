<script setup>
import { ref } from 'vue'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'

const zones = [
  { title: 'В пределах города', text: 'Доставим в течение 2–3 часов с момента подтверждения заказа, круглосуточно.', price: 'от 600 руб.' },
  { title: 'Пригород (до 20 км)', text: 'Доставка в течение дня, время согласовывается с получателем заранее по телефону.', price: 'от 1000 руб.' },
  { title: 'Самовывоз', text: 'Заберите готовый букет из нашего шоу-рума в удобное время — сообщим, как только всё будет готово.', price: 'бесплатно' },
]

const faq = [
  { question: 'Можно ли выбрать точное время доставки?', answer: 'Да, при оформлении заявки укажите желаемую дату и добавьте время в комментарии — мы согласуем его с курьером.' },
  { question: 'Что делать, если получателя нет дома?', answer: 'Курьер свяжется по указанному телефону, чтобы уточнить новое время или адрес доставки.' },
  { question: 'Можно ли сделать доставку анонимной?', answer: 'Да, эта услуга указана в разделе «Дополнительные услуги» на главной странице — получатель не узнает, от кого букет.' },
  { question: 'Как оформить возврат или обмен?', answer: 'Свяжитесь с нами через страницу «Контакты» в течение суток с момента доставки — поможем решить вопрос.' },
]

// Раскрывающиеся вопросы: открыт только один
const faqList = ref(null)

function onFaqToggle(event) {
  const current = event.target
  if (!current.open) return
  faqList.value.querySelectorAll('.faq-item').forEach((item) => {
    if (item !== current) item.removeAttribute('open')
  })
}
</script>

<template>
  <BreadcrumbNav :items="[{ label: 'Главная', to: '/' }, { label: 'Доставка и оплата' }]" />

  <section class="section">
    <h1>Доставка и оплата</h1>
    <p>
      Собираем букет в течение часа после подтверждения заказа и доставляем
      его по указанному адресу. Ниже — сроки, стоимость по зонам и доступные
      способы оплаты.
    </p>
  </section>

  <section class="section" id="delivery">
    <h2>Зоны и сроки доставки</h2>

    <div class="info-grid">
      <div v-for="zone in zones" :key="zone.title" class="info-card">
        <h3>{{ zone.title }}</h3>
        <p>{{ zone.text }}</p>
        <span class="info-card__price">{{ zone.price }}</span>
      </div>
    </div>
  </section>

  <section class="section" id="payment">
    <h2>Способы оплаты</h2>

    <ul class="payment-methods">
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="5" width="20" height="14" rx="2"></rect>
          <line x1="2" y1="10" x2="22" y2="10"></line>
        </svg>
        <div>
          <h3>Банковской картой онлайн</h3>
          <p>Оплата на сайте при оформлении заказа — Visa, Mastercard, МИР.</p>
        </div>
      </li>

      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 9V7a5 5 0 0 0-10 0v2"></path>
          <rect x="3" y="9" width="18" height="12" rx="2"></rect>
        </svg>
        <div>
          <h3>Картой курьеру</h3>
          <p>Оплата переносным терминалом прямо в момент доставки букета.</p>
        </div>
      </li>

      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
        <div>
          <h3>Наличными курьеру</h3>
          <p>Расчёт наличными при получении заказа, сдача — без ограничений по сумме.</p>
        </div>
      </li>

      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="4" y="3" width="16" height="18" rx="2"></rect>
          <line x1="9" y1="8" x2="15" y2="8"></line>
          <line x1="9" y1="12" x2="15" y2="12"></line>
        </svg>
        <div>
          <h3>По счёту для организаций</h3>
          <p>Выставляем счёт и закрывающие документы для юридических лиц.</p>
        </div>
      </li>
    </ul>
  </section>

  <section class="section" id="faq">
    <h2>Частые вопросы</h2>

    <div ref="faqList" class="faq-list">
      <details v-for="item in faq" :key="item.question" class="faq-item" @toggle="onFaqToggle">
        <summary>{{ item.question }}</summary>
        <p>{{ item.answer }}</p>
      </details>
    </div>
  </section>
</template>
