import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
// Вёрстка и стили перенесены из КР №4 без изменений в дизайне
import './assets/style.css'
import './assets/responsive.css'
// Стили только для того, чего в КР №4 не было (skeleton, ошибка загрузки, 404)
import './assets/vue-extras.css'

createApp(App).use(router).mount('#app')
