import { createRouter, createWebHashHistory } from 'vue-router'

import Case from '@/views/Case.vue'
import Case1 from '@/views/Case1.vue'
import Home from '@/views/Home.vue'


const routes = [
  // { path: '/', name: 'home', component: Home },
  { path: '/', redirect: '/case' },
  { path: '/home', name: 'home', component: Home},
  { path: '/case', name: 'case', component: Case },
  { path: '/case1', name: 'case1', component: Case1 },

  
]

export default createRouter({
  history: createWebHashHistory(),
  routes
})