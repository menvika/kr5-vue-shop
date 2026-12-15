import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../views/HomePage.vue'

const SITE_TITLE = 'Учебный интернет-магазин букетов'

const routes = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'Главная' } },
  {
    path: '/catalog',
    name: 'catalog',
    component: () => import('../views/CatalogPage.vue'),
    meta: { title: 'Каталог' },
  },
  {
    path: '/catalog/:productId',
    name: 'product',
    component: () => import('../views/ProductPage.vue'),
    meta: { title: 'Товар' },
  },
  {
    path: '/delivery',
    name: 'delivery',
    component: () => import('../views/DeliveryPage.vue'),
    meta: { title: 'Доставка и оплата' },
  },
  {
    path: '/contacts',
    name: 'contacts',
    component: () => import('../views/ContactsPage.vue'),
    meta: { title: 'Контакты' },
  },
  {
    path: '/order',
    name: 'order',
    component: () => import('../views/OrderPage.vue'),
    meta: { title: 'Заявка' },
  },
  {
    path: '/cart',
    name: 'cart',
    component: () => import('../views/CartPage.vue'),
    meta: { title: 'Корзина' },
  },
  // Любой неизвестный адрес
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundPage.vue'),
    meta: { title: 'Страница не найдена' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    // якоря вида #advantages на главной и #main у ссылки «Перейти к основному содержимому»
    if (to.hash) return { el: to.hash, top: 0 }
    // смена фильтров в каталоге (?q=...) не должна прокручивать страницу вверх
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = `${to.meta.title} — ${SITE_TITLE}`
})

export default router
