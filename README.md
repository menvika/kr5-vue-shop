# kr5-vue-shop — интернет-магазин букетов на Vue 3

**Контрольная работа №5.** Тема: SPA интернет-магазина на Vue.
**Выбранный вариант:** Vue 3 + Vite (Single File Components, `<script setup>`, Vue Router).
**Автор:** Меньшикова Виктория Даниловна, группа ЭФБО-06-25.
**Опубликованная версия:** https://menvika.github.io/kr5-vue-shop/

## Предметная область
Магазин букетов (продолжение проекта из КР №1–№4). Каталог из 8 букетов, поиск, фильтры, корзина с промокодами и форма заявки на заказ.

## Запуск
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # сборка в dist/ (+ копия 404.html для GitHub Pages)
npm run preview    # просмотр собранной версии
npm run build:pages  # сборка с base=/kr5-vue-shop/ для GitHub Pages
```
Нужен Node.js 18+ (проверено на Node 22).

## Структура
```
public/products.json      данные каталога (мок-API)
public/images/            изображения (jpg + webp, несколько размеров)
src/main.js               точка входа
src/App.vue               каркас: шапка, <RouterView>, подвал, уведомление
src/assets/style.css      стили из КР №4 (база)
src/assets/responsive.css адаптив из КР №4
src/assets/vue-extras.css стили только для Vue-состояний (skeleton, ошибка, 404)
src/router/index.js       маршруты
src/api/                  productsApi.js (getProducts, getProductById), ordersApi.js
src/composables/          useProducts, useCart, useFavorites, useToast, useProductDialog, useAddedFlash
src/utils/                форматирование, пути к картинкам, фильтрация/сортировка, итоги корзины, валидация, storage
src/data/                 категории, промокоды
src/components/           AppHeader, BreadcrumbNav, CatalogControls, CatalogEmptyState, SearchInput,
                          ProductCard, ProductList, ProductPicture, ProductDialog, PaginationNav,
                          FormField, AgreementField, ContactDialog, EmptyState, ErrorMessage, SkeletonGrid
src/views/                HomePage, CatalogPage, ProductPage, DeliveryPage, ContactsPage,
                          OrderPage, CartPage, NotFoundPage
```

## Маршруты
| URL | Страница |
|---|---|
| `/` | HomePage — главная |
| `/catalog` | CatalogPage — каталог (поиск, фильтры, сортировка) |
| `/catalog/:productId` | ProductPage — товар по параметру маршрута (`/catalog/1`; `/catalog/999` → «Товар не найден») |
| `/delivery` | DeliveryPage — доставка и оплата (зоны, способы оплаты, FAQ) |
| `/contacts` | ContactsPage — контакты и окно «Оставить заявку» |
| `/order` | OrderPage — форма заявки (`/order?product=3` предвыбирает товар) |
| `/cart` | CartPage — корзина |
| `/:pathMatch(.*)*` | NotFoundPage — 404 |

## Компоненты
- **AppHeader** — логотип, меню (4 пункта), бургер на мобильных (Esc / клик вне меню закрывают), корзина со счётчиком.
- **BreadcrumbNav** — хлебные крошки (`items`).
- **SearchInput** — поле поиска (`modelValue` + `update:modelValue`).
- **CatalogControls** — сворачиваемый блок фильтров (`<details>`): поиск, категория, цена «от/до», «только в наличии», «избранное»; шесть `defineModel`, событие `reset`.
- **CatalogEmptyState** — «Ничего не найдено» со сбросом фильтров и кнопками категорий.
- **ProductList** — `v-for` с `:key`, пустое состояние, обработчики корзины/избранного.
- **ProductCard** — props `product`, `isFavorite`, `sizes`; emit `add-to-cart`, `toggle-favorite`, `open-details`.
- **ProductDialog** — модальное окно «Подробнее» на `<dialog>` (состояние в `useProductDialog`).
- **ContactDialog** — окно обратной связи на странице «Контакты» (`v-model:open`).
- **AgreementField** — чекбокс согласия с ошибкой.
- **ProductPicture** — адаптивная картинка (webp/jpg, srcset).
- **PaginationNav** — пагинация (`update:page`).
- **FormField** — поле формы с `defineModel`, ошибкой и подсказкой (слот для `<select>`).
- **EmptyState / ErrorMessage / SkeletonGrid** — состояния «пусто», «ошибка + повтор», «загрузка».

## Данные
`public/products.json`: `id`, `title`, `category` (`mono|mixed|basket`), `price`, `isAvailable`, `rating`, `reviews`, `description`, `specs`, `image`. Товар №8 — «Нет в наличии».

## Вёрстка из КР №4
Разметка и стили перенесены из КР №4 (`kr4-js-shop`): шапка с бургером и четырьмя пунктами меню, главная (hero, преимущества, популярные товары, таблица услуг), каталог с фильтрами и пагинацией, окно «Подробнее», страница товара, корзина, заявка, «Доставка и оплата», «Контакты», тост с котом, подвал. Каждая страница КР №4 стала Vue-маршрутом, повторяющиеся блоки — компонентами. Файлы `style.css` и `responsive.css` взяты без изменений, кроме путей к картинкам (`../images/` → `/images/`, чтобы Vite брал их из `public/`).

## Поиск, фильтр, сортировка
Поиск по названию (без учёта регистра), фильтр по категории и по цене («от/до»), «только в наличии», «избранное», сортировка по цене и названию (на копии массива). Состояние хранится в URL (`?q=&category=&from=&to=&sort=&page=`), поэтому ссылку можно сохранить. Если ничего не найдено — пустое состояние с кнопкой сброса. Если данных нет совсем — приложение не падает.

## Форма заявки
Поля: имя, телефон, e-mail (необязателен), букет и количество (или состав корзины), дата доставки (не в прошлом), способ получения (курьер / самовывоз), адрес (только для курьера), комментарий (до 300 символов), согласие. Валидация: обязательные поля, формат e-mail и телефона, количество 1–20, дата, адрес, согласие. Ошибки выводятся на странице (под полями и общим списком со ссылками), `alert()` не используется. Черновик сохраняется в `localStorage` (`kr5-order-draft`) и очищается после успешной отправки и по кнопке «Очистить форму». Отправка имитируется (`ordersApi.submitOrder`, 900 мс), после успеха — сообщение «Заявка подготовлена», корзина очищается.

## API / mock-слой
`src/api/productsApi.js`: `getProducts()` и `getProductById(id)` читают `public/products.json` через `fetch`, с имитацией задержки 450 мс, кэшем и понятными ошибками (сеть, HTTP, JSON, формат). `useProducts` отдаёт `products`, `loading`, `error`, `reload`. На страницах есть skeleton-загрузка и ошибка с кнопкой «Повторить».

## Самостоятельные улучшения
- Полноценная корзина (количество ±, удаление, подтверждение очистки), хранение в `localStorage`, синхронизация между вкладками.
- Итоги через `reduce`, промокоды `SPRING10` (−10%) и `FLOWERS500` (−500 руб. от 5000 руб.).
- Избранное (localStorage), пагинация (6 на страницу), похожие товары.
- Фильтры синхронизируются с URL.
- Черновик формы, расширенная валидация, имитация отправки.
- Skeleton, ошибка + повтор, уведомления (toast).
- Адаптивность 360–1440 px, доступность (skip-link, aria, focus-visible, `prefers-reduced-motion`).
- Динамический `document.title`, ленивая загрузка страниц.
- Деплой на GitHub Pages через GitHub Actions (`.github/workflows/deploy.yml`, `404.html` для SPA-маршрутов).

## Как проверить
Откройте: `/`, `/catalog`, `/catalog/1`, `/catalog/999`, `/delivery`, `/contacts`, `/order`, `/cart`, `/unknown-page`. Консоль браузера без ошибок и предупреждений.

## Контрольные вопросы (кратко)

### Общие
1. **SPA** — одностраничное приложение: страница загружается один раз, «переходы» выполняет JS без перезагрузки.
2. **Компонент** — независимый блок UI со своими шаблоном, логикой и стилями.
3. **Props** — данные от родителя к ребёнку (только для чтения).
4. **Emit/события** — способ ребёнка сообщить родителю о действии.
5. **Состояние (state)** — данные, от изменения которых меняется интерфейс.
6. **Роутинг** — сопоставление URL и страницы без перезагрузки.
7. **Параметр маршрута** — динамическая часть пути (`:productId`).
8. **404** — маршрут-«ловушка» `/:pathMatch(.*)*`.
9. **Фильтрация/сортировка** — вычисление нового списка из исходного через `filter`/`sort` (на копии).
10. **Пустое состояние** — сообщение, когда нечего показывать.
11. **Состояния loading/error** — индикация загрузки и ошибки с повтором.
12. **Валидация** — проверка данных формы до отправки, ошибки показываются на странице.
13. **localStorage** — хранение строк в браузере; читать через `JSON.parse` в `try/catch`.
14. **fetch** — HTTP-запрос, возвращает Promise; нужно проверять `response.ok`.
15. **mock-API** — имитация сервера (JSON-файл + слой функций).
16. **Зачем `key`** — Vue отличает элементы списка и корректно обновляет DOM.
17. **Mobile First** — базовые стили для телефона, `min-width` для широких экранов.
18. **Деплой** — сборка `npm run build` и публикация `dist/` (GitHub Pages).

### Vue
1. **SFC** — файл `.vue` с `<template>`, `<script>`, `<style>`.
2. **`<template>`** — разметка с директивами и `{{ }}`.
3. **`<script setup>`** — компактный синтаксис Composition API: всё объявленное доступно в шаблоне.
4. **`ref`** — реактивное значение; в скрипте `.value`, в шаблоне без неё.
5. **`computed`** — вычисляемое значение с кэшем, пересчитывается при смене зависимостей.
6. **`v-model`** — двусторонняя привязка (`:value` + `@input`).
7. **`v-if / v-else`** — условный рендер.
8. **`v-for`** — рендер списка, обязателен `:key` (уникальный `id`, не индекс).
9. **`defineProps`** — объявление props.
10. **`defineEmits`** — объявление событий.
11. **v-model на компоненте** — `modelValue` + `update:modelValue` или макрос `defineModel()`.
12. **Vue Router** — `createRouter`, `routes`, `<RouterLink>`, `<RouterView>`.
13. **`useRoute`** — доступ к текущему маршруту (`route.params.productId`); **`useRouter`** — навигация (`push`, `replace`).
14. **Страница 404** — маршрут с `pathMatch(.*)*`.
15. **`watch`** — реакция на изменение данных (например, смена `productId`).
