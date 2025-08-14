import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import ClientsIndexView from '../views/Clients/ClientsIndexView.vue';
import PackagesIndexView from '../views/Packages/PackagesIndexView.vue';
import ConfigurationsView from '../views/ConfiguracoesView.vue';
import AppLayout from '../layouts/AppLayout.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard'
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: DashboardView,
      },
      {
        path: 'clients',
        name: 'ClientsIndex',
        component: ClientsIndexView,
      },
      {
        path: '/packages',
        name: 'packages',
        component: PackagesIndexView
      },
      {
        path: 'configuracoes',
        name: 'Configuracoes',
        component: ConfigurationsView,
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Guarda de rota para verificar autenticação
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('user_token');
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login');
  } else if (to.path === '/login' && isAuthenticated) {
    next('/dashboard');
  } else {
    next();
  }
});

export default router
