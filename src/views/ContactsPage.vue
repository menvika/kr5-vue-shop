<script setup>
import { ref } from 'vue'
import BreadcrumbNav from '../components/BreadcrumbNav.vue'
import ContactDialog from '../components/ContactDialog.vue'

const dialogOpen = ref(false)
</script>

<template>
  <BreadcrumbNav :items="[{ label: 'Главная', to: '/' }, { label: 'Контакты' }]" />

  <section class="section">
    <h1>Контакты</h1>
    <p>
      Свяжитесь с нами удобным способом — или оставьте заявку через форму
      обратной связи, и мы перезвоним в течение рабочего дня.
    </p>

    <ul class="contact-list">
      <li>
        <span class="contact-list__label">Телефон</span>
        <a href="tel:+79000000000">+7 (900) 000-00-00</a>
      </li>
      <li>
        <span class="contact-list__label">Адрес</span>
        г. Москва, учебный проект
      </li>
      <li>
        <span class="contact-list__label">E-mail</span>
        <a href="mailto:info@example.com">info@example.com</a>
      </li>
      <li>
        <span class="contact-list__label">Часы работы</span>
        ежедневно, 9:00–21:00
      </li>
      <li>
        <span class="contact-list__label">Отдел корпоративных заказов</span>
        <a href="mailto:corp@example.com">corp@example.com</a>
      </li>
      <li>
        <span class="contact-list__label">Доставка</span>
        Круглосуточно
      </li>
    </ul>
  </section>

  <section class="section" id="feedback">
    <h2>Обратная связь</h2>
    <p>
      Есть вопрос по букету или хотите оформить заказ по телефону —
      оставьте заявку, и мы свяжемся с вами сами.
    </p>

    <button type="button" class="button" id="open-order-dialog" @click="dialogOpen = true">Написать нам</button>
  </section>

  <ContactDialog v-model:open="dialogOpen" />
</template>
