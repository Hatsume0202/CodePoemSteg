import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

// Configure highlight.js
import hljs from 'highlight.js'
import 'highlight.js/styles/atom-one-dark.css'

const app = createApp(App)

// Make hljs available globally for components
app.config.globalProperties.$hljs = hljs

app.mount('#app')
