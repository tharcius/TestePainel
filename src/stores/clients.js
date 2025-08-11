import { defineStore } from 'pinia';
import axios from 'axios'; // Importa o Axios

// Usando a variável de ambiente para a URL base da API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Configuração básica do Axios para incluir a URL base
const apiClient = axios.create({
  baseURL: API_BASE_URL, // Ex: http://localhost/api
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Adiciona um interceptor para incluir o token de autenticação em todas as requisições
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('user_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

export const useClientsStore = defineStore('clients', {
  state: () => ({
    clients: [],
    loading: false,
    error: null,
    selectedClient: null,
  }),

  getters: {
    getClientById: (state) => (id) => {
      return state.clients.find(client => client.id === id);
    },
  },

  actions: {
    async fetchClients() {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.get('/clients');

        this.clients = response.data.data.map(client => ({
          ...client,
          is_active: client.enabled === true,
        }));
      } catch (error) {
        console.error('Erro ao buscar clientes:', error);
        this.error = error.response?.data?.message || error.message || 'Erro de rede desconhecido';
      } finally {
        this.loading = false;
      }
    },

    async toggleClientStatus(clientId) {
      this.loading = true;
      this.error = null;
      try {
        const clientIndex = this.clients.findIndex(c => c.id === clientId);
        if (clientIndex === -1) throw new Error('Cliente não encontrado.');

        const currentStatus = this.clients[clientIndex].is_active;
        const newStatus = !currentStatus;

        await apiClient.get(`/clients/toggle/${clientId}`); // Endpoint inalterado para toggle

        this.clients[clientIndex].is_active = newStatus;
        alert(`Cliente ${this.clients[clientIndex].name} foi ${newStatus ? 'ativado' : 'inativado'} com sucesso!`);
      } catch (error) {
        console.error('Erro ao alterar status:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao alterar status do cliente.';
        alert(`Erro ao alterar status: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    async deleteClient(clientId) {
      this.loading = true;
      this.error = null;
      if (!confirm(`Tem certeza que deseja deletar o cliente com ID: ${clientId}? Essa ação é irreversível!`)) {
        this.loading = false;
        return;
      }

      try {
        await apiClient.delete(`/clients/${clientId}`); // Endpoint inalterado para deletar cliente

        this.clients = this.clients.filter(c => c.id !== clientId);
        alert('Cliente deletado com sucesso!');
      } catch (error) {
        console.error('Erro ao deletar cliente:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao deletar cliente.';
        alert(`Erro ao deletar cliente: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    // --- MUDANÇA AQUI: ENDPOINT PARA /screens ---
    async addScreen(clientId, bouquetIds) {
      this.loading = true;
      this.error = null;

      const bouquetString = JSON.stringify(bouquetIds);
      const payload = {
        client_id: clientId,
        bouquets: bouquetString
      };

      try {
        const response = await apiClient.post('/screens', payload);

        const newScreenData = response.data.data;

        // Validação ainda crucial! Esperamos o id, username e password
        if (!newScreenData || !newScreenData.id || !newScreenData.username || !newScreenData.password) {
          throw new Error('Backend não retornou dados completos da nova tela (id, username, password) na propriedade "data".');
        }

        const clientIndex = this.clients.findIndex(c => c.id === clientId);

        if (clientIndex !== -1) {
          const updatedClient = { ...this.clients[clientIndex] };
          updatedClient.screens.push(newScreenData);
          this.clients[clientIndex] = updatedClient;

          if (this.selectedClient && this.selectedClient.id === clientId) {
            this.selectedClient = { ...this.selectedClient };
            this.selectedClient.screens.push(newScreenData);
          }
        }
        alert('Nova tela adicionada com sucesso!');

      } catch (error) {
        console.error('Erro ao adicionar nova tela:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao adicionar nova tela.';
        alert(`Erro ao adicionar nova tela: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    // --- MUDANÇA AQUI: ENDPOINT PARA /screens/{id} e parâmetro screenId ---
    async deleteScreen(clientId, screenIdToDelete) { // Agora espera o ID da tela
      this.loading = true;
      this.error = null;
      if (!confirm(`Tem certeza que deseja excluir esta tela (ID: ${screenIdToDelete})?`)) {
        this.loading = false;
        return;
      }

      try {
        // Agora DELETE para /api/screens/{idDaTela}
        await apiClient.delete(`/screens/${screenIdToDelete}`);

        const clientIndex = this.clients.findIndex(c => c.id === clientId);
        if (clientIndex !== -1) {
          const updatedClient = { ...this.clients[clientIndex] };
          // Filtra pelo ID da tela
          updatedClient.screens = updatedClient.screens.filter(s => s.id !== screenIdToDelete);
          this.clients[clientIndex] = updatedClient;

          if (this.selectedClient && this.selectedClient.id === clientId) {
            this.selectedClient = { ...this.selectedClient };
            this.selectedClient.screens = this.selectedClient.screens.filter(s => s.id !== screenIdToDelete);
          }
        }
        alert('Tela excluída com sucesso!');

      } catch (error) {
        console.error('Erro ao excluir tela:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao excluir tela.';
        alert(`Erro ao excluir tela: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    setSelectedClient(client) {
      this.selectedClient = client;
    },
    clearSelectedClient() {
      this.selectedClient = null;
    },
  },
});
