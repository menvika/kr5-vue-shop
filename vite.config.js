import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base задаётся флагом --base при сборке для GitHub Pages (см. npm run build:pages)
export default defineConfig({
  plugins: [vue()],
})
