// src/stores/user.js
import { defineStore } from 'pinia';
import apiClient from '@/api/axios';

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,         // Para armazenar os dados do usuário
    loading: false,     // Indicador de carregamento
    error: null,        // Para armazenar mensagens de erro
  }),

  getters: {
    // Exemplo de getter: verificar se o usuário está logado
    isLoggedIn: (state) => !!state.user,
    // Exemplo de getter: obter o ID do usuário
    userId: (state) => state.user ? state.user.id : null,
    // Exemplo de getter: obter o nome do usuário
    userName: (state) => state.user ? state.user.name : 'Convidado',
  },

  actions: {
    async fetchUser() {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.get('/user');
        this.user = response.data; // Assume que 'response.data' contém o objeto do usuário diretamente
        console.log('Dados do usuário carregados:', this.user);
      } catch (error) {
        console.error('Erro ao buscar dados do usuário:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao carregar dados do usuário.';
      } finally {
        this.loading = false;
      }
    },

    // Ação para limpar os dados do usuário (ex: ao fazer logout)
    clearUser() {
      this.user = null;
      this.error = null;
      // O loading é resetado automaticamente ao iniciar fetchUser ou ao carregar a página
    }
  },
});
