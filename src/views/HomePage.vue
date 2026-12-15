<script setup>
import { computed } from 'vue'
import ProductList from '../components/ProductList.vue'
import SkeletonGrid from '../components/SkeletonGrid.vue'
import ErrorMessage from '../components/ErrorMessage.vue'
import { useProducts } from '../composables/useProducts'
import { sortProducts } from '../utils/productUtils'

const { products, loading, error, reload } = useProducts()

// Три доступных товара с лучшим рейтингом
const popular = computed(() =>
  sortProducts(
    products.value.filter((product) => product.isAvailable),
    'rating-desc'
  ).slice(0, 3)
)
</script>

<template>
  <section class="hero">
    <section class="hero-image">
      <div class="hero-content">
        <div class="hero-desc">
          <h1 class="hero-title">Учебный проект интернет-магазина букетов</h1>
          <p>
            Учебный интернет-магазин букетов с интерактивным каталогом: поиск, фильтры,
            сортировка, корзина, избранное и промокод. Всё работает на Vue 3.
          </p>
        </div>

        <nav class="hero-links">
          <ul>
            <!-- Обычные якоря: RouterLink отметил бы все три ссылки как «текущую страницу» -->
            <li><a href="#advantages">Преимущества</a></li>
            <li><a href="#popular">Популярные товары</a></li>
            <li><a href="#dopoln">Дополнительные услуги</a></li>
          </ul>
        </nav>
      </div>
    </section>
  </section>

  <section class="section" id="advantages">
    <h2>Преимущества проекта</h2>

    <ul class="advantages-list">
      <li>каталог собирается из данных компонентами Vue 3;</li>
      <li>поиск, фильтры и сортировка без перезагрузки страницы;</li>
      <li>корзина и избранное сохраняются в localStorage;</li>
      <li>тостики<s>🍞</s>;</li>
      <li>форма заявки с проверкой данных и понятными сообщениями об ошибках.</li>
    </ul>
  </section>

  <section class="section" id="popular">
    <h2>Популярные товары</h2>

    <SkeletonGrid v-if="loading" :count="3" />
    <ErrorMessage v-else-if="error" :message="error" @retry="reload" />
    <ProductList v-else id="popular-grid" :products="popular" />
  </section>

  <section id="dopoln" class="section">
    <h2>Дополнительные услуги</h2>

    <div class="table-wrapper">
      <table class="services-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Услуга</th>
            <th role="columnheader" scope="col">Описание</th>
            <th role="columnheader" scope="col">Цена</th>
          </tr>
        </thead>

        <tbody role="rowgroup">
          <tr role="row">
            <td role="cell" data-label="Услуга">Персональная открытка</td>
            <td role="cell" data-label="Описание">Мы напечатаем вашу подпись или послание на стильной открытке</td>
            <td role="cell" data-label="Цена">500 ₽</td>
          </tr>

          <tr role="row">
            <td role="cell" data-label="Услуга">Сладкий подарок</td>
            <td role="cell" data-label="Описание">Добавим к букету конфеты, шоколад или десерт на ваш выбор</td>
            <td role="cell" data-label="Цена">от 700 ₽</td>
          </tr>

          <tr role="row">
            <td role="cell" data-label="Услуга">Анонимная доставка</td>
            <td role="cell" data-label="Описание">Получатель не узнает, от кого подарок - если вы не захотите</td>
            <td role="cell" data-label="Цена">100 ₽</td>
          </tr>

          <tr role="row">
            <td role="cell" data-label="Услуга">Цветочная подписка</td>
            <td role="cell" data-label="Описание">Регулярные доставки свежих букетов каждую неделю или месяц</td>
            <td role="cell" data-label="Цена">от 2 500 ₽</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
