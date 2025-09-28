// src/stores/user.js
import { defineStore } from 'pinia';
import apiClient from '@/api/axios';
import router from '../router';

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    userId: null,
    isAuthenticated: false,
    permissions: [],
    roles: [],
    loading: false,
    error: null,
  }),
  actions: {
    async fetchUser() {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.get('/user');
        this.user = response.data;
        this.userId = response.data.id;
        this.isAuthenticated = true;

        // NOVO: Extrai as permissões e roles
        this.permissions = response.data.permissions.map(p => p.name);
        this.roles = response.data.roles.map(r => r.name);

      } catch (err) {
        this.user = null;
        this.userId = null;
        this.isAuthenticated = false;
        this.permissions = [];
        this.roles = [];
        this.error = err.response?.data?.message || 'Falha ao buscar dados do usuário.';
        // Se for um erro 401 ou 403, pode ser uma sessão expirada ou não autorizado
        if (err.response?.status === 401 || err.response?.status === 403) {
          // Opcional: Redirecionar para login ou página de não autorizado
          console.warn('Sessão expirada ou não autorizado. Redirecionando para login.');
          router.push('/login');
        }
        console.error('Erro ao buscar usuário:', err);
      } finally {
        this.loading = false;
      }
    },

    // ... outras ações como login, logout
    async logout() {
      this.loading = true;
      this.error = null;
      try {
        await apiClient.post('/logout'); // Seu endpoint de logout Sanctum
        this.$reset(); // Reseta o estado do store
        // Opcional: Redirecionar para a página de login
        router.push('/login');
      } catch (err) {
        this.error = err.response?.data?.message || 'Erro ao fazer logout.';
        console.error('Erro ao fazer logout:', err);
      } finally {
        this.loading = false;
      }
    },

    clearUser() {
      this.$reset();
    }
  },
  getters: {
    // Getter para verificar se o usuário tem uma permissão específica
    hasPermission: (state) => (permissionName) => {
      return state.permissions.includes(permissionName);
    },
    // Getter para verificar se o usuário tem um role específico
    hasRole: (state) => (roleName) => {
      return state.roles.includes(roleName);
    }
  }
});
