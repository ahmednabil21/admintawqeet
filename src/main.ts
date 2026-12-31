import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { applyUiLocale, locale } from './composables/useI18n'
import { router } from './router'
import './styles/tokens.css'
import './style.css'
import 'leaflet/dist/leaflet.css'

applyUiLocale(locale.value)
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js')
}
createApp(App).use(createPinia()).use(router).mount('#app')
