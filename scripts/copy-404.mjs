// GitHub Pages не знает про клиентские маршруты (/catalog/1) и на обновлении страницы
// отдаёт 404. Копия index.html под именем 404.html решает это: Pages отдаст приложение,
// а Vue Router сам откроет нужный маршрут.
import { copyFileSync, existsSync } from 'node:fs'

if (existsSync('dist/index.html')) {
  copyFileSync('dist/index.html', 'dist/404.html')
  console.log('dist/404.html создан')
}
