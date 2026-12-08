import { createRouter, createWebHistory } from 'vue-router'
import ScenarioView from '@/views/ScenarioView.vue'
import TaskListView from '@/views/TaskListView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'tasks', component: TaskListView, meta: { title: 'Daftar Tugas' } },
    { path: '/skenario', name: 'scenarios', component: ScenarioView, meta: { title: 'Skenario Uji API' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
