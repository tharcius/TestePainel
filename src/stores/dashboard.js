import { defineStore } from 'pinia';

// Função auxiliar para obter o token de autenticação
const getAuthHeaders = () => {
  const token = localStorage.getItem('user_token');
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

// Usando a variável de ambiente para a URL base da API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    summaryData: {
      total_clients: 0,
      active_clients: 0,
      inactive_clients: 0,
      total_telas: 0,
      available_licenses: 0,
      last_login_at: null, // Armazenará a data do último login como string ISO
    },
    loading: false,
    error: null,
  }),
  actions: {
    async fetchSummaryData() {
      this.loading = true;
      this.error = null;
      try {
        const response = await fetch(`${API_BASE_URL}/dashboard/summary`, { // Endpoint hipotético
          method: 'GET',
          headers: getAuthHeaders(),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Falha ao carregar resumo do dashboard');
        }

        const data = await response.json();
        this.summaryData = data; // Assume que o backend retorna um objeto com as chaves esperadas
      } catch (error) {
        console.error('Erro ao buscar resumo do dashboard:', error);
        this.error = error.message || 'Erro de rede desconhecido';
      } finally {
        this.loading = false;
      }
    },
  },
});
