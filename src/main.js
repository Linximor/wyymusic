import './assets/iconfont.css'//全局引入字体样式

import { createApp } from 'vue'
import { createPinia } from 'pinia'

// 引入element-plus组件库
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

  



import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)//在Vue实例中使用element-plus组件库

app.mount('#app')