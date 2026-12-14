import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../views/HomePage.vue'
import CatalogPage from '../views/CatalogPage.vue'
import ProductPage from '../views/ProductPage.vue'
import CartPage from '../views/CartPage.vue'
import OrderPage from '../views/OrderPage.vue'
import NotFoundPage from '../views/NotFoundPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomePage, meta: { title: 'Цветочная студия' } },
    { path: '/catalog', component: CatalogPage, meta: { title: 'Каталог букетов' } },
    { path: '/catalog/:productId', component: ProductPage, meta: { title: 'Букет' } },
    { path: '/favorites', component: CatalogPage, props: { onlyFavorites: true }, meta: { title: 'Избранное' } },
    { path: '/cart', component: CartPage, meta: { title: 'Корзина' } },
    { path: '/order', component: OrderPage, meta: { title: 'Заявка' } },
    { path: '/:pathMatch(.*)*', component: NotFoundPage, meta: { title: 'Страница не найдена' } }
  ],
  scrollBehavior(to, from, saved) { return saved || { top: 0 } }
})
router.afterEach(to => { document.title = to.meta.title + ' · FL' })
export default router
