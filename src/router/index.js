import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/stores/user'; // Importe seu store de usuário
import { useToast } from 'primevue/usetoast'; // Importe o useToast

import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import ClientsIndexView from '../views/Clients/ClientsIndexView.vue';
import PackagesIndexView from '../views/Packages/PackagesIndexView.vue';
import ConfigurationsView from '../views/ConfiguracoesView.vue';
import AppLayout from '../layouts/AppLayout.vue';
import UnauthorizedView from '../views/UnauthorizedView.vue'; // Crie esta view para acesso negado

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { guest: true } // Indica que esta rota é apenas para 'convidados' (não autenticados)
  },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true }, // Todas as rotas filhas exigirão autenticação por padrão
    children: [
      {
        path: '',
        redirect: '/dashboard'
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: DashboardView,
        meta: { permission: 'view dashboard' } // Exemplo: Apenas usuários com esta permissão podem ver o dashboard
      },
      {
        path: 'clients',
        name: 'ClientsIndex',
        component: ClientsIndexView,
        meta: { permission: 'view client' } // Exige a permissão 'view clients'
      },
      {
        path: 'packages', // Modificado para ser um filho de '/'
        name: 'PackagesIndex', // Nome da rota atualizado para refletir o componente
        component: PackagesIndexView,
        meta: { permission: 'view package' } // Exige a permissão 'manage packages'
      },
      {
        path: 'configuracoes',
        name: 'Configuracoes',
        component: ConfigurationsView,
        meta: { permission: 'view configuration' } // Exige a permissão 'manage configurations'
      },
      {
        path: 'unauthorized',
        name: 'Unauthorized',
        component: UnauthorizedView, // Página para quando o usuário não tem permissão
        meta: { requiresAuth: true } // Exige autenticação para ver a página de acesso negado
      }
    ]
  },
  // Catch-all para rotas não encontradas
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: UnauthorizedView // Ou uma view 404 dedicada
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

// Guarda de rota para verificar autenticação e permissões
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore();
  const toast = useToast(); // Instância do toast

  // Se a rota exige autenticação e o usuário não está autenticado e não está carregando dados
  if (to.meta.requiresAuth && !userStore.isAuthenticated && !userStore.loading) {
    // Tenta buscar os dados do usuário. Isso também verifica o token Sanctum no backend.
    await userStore.fetchUser();
  }

  // Se a rota é para convidados (login) E o usuário já está autenticado, redireciona para o dashboard
  if (to.meta.guest && userStore.isAuthenticated) {
    toast.add({ severity: 'info', summary: 'Info', detail: 'Você já está logado.', life: 3000 });
    return next({ name: 'Dashboard' });
  }

  // Se a rota exige autenticação E o usuário NÃO está autenticado
  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: 'Você precisa estar logado para acessar esta página.', life: 5000 });
    return next({ name: 'Login' });
  }

  // Se a rota exige uma permissão específica E o usuário NÃO tem essa permissão
  if (to.meta.permission && !userStore.hasPermission(to.meta.permission)) {
    toast.add({ severity: 'error', summary: 'Acesso Negado', detail: `Você não tem permissão para acessar: ${to.name}.`, life: 5000 });
    return next({ name: 'Unauthorized' }); // Redireciona para uma página de acesso negado
  }

  // Tudo certo, prossegue
  next();
});

export default router;
