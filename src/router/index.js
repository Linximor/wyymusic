import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    //路由配置 浏览器地址栏路径动态匹配相应的Vue组件
    { path: '/', name:'Discover',component: () => import('@/views/Discover.vue') },
    { path: '/recommend', name:'Recommend',component: () => import('@/views/Recommend.vue') },
    { path: '/new', name:'NEW',component: () => import('@/views/NEW.vue') },
    { path: '/playlist/:id', name:'PlaylistDetail',component: () => import('@/views/PlaylistDetail.vue') },
    { path: '/search', name:'Search',component: () => import('@/views/Search.vue') },
  ],
})

export default router
