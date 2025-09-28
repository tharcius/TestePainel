// src/stores/clients.js
import { defineStore } from 'pinia';
import apiClient from '@/api/axios'; // Importa a instância do Axios configurada

export const useClientsStore = defineStore('clients', {
  state: () => ({
    clients: [],
    loading: false,
    error: null,
    selectedClient: null,
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    totalClients: 0,
  }),

  getters: {
    getClientById: (state) => (id) => {
      return state.clients.find(client => client.id === id);
    },
  },

  actions: {
    async fetchClients(page = 1, perPage = this.perPage, searchTerm = '') {
      this.loading = true;
      this.error = null;
      try {
        const params = { page, per_page: perPage };
        if (searchTerm) {
          params.search = searchTerm;
        }

        const response = await apiClient.get('/clients', { params });

        this.clients = response.data.data.map(client => ({
          ...client,
          is_active: client.enabled,
        }));
        this.currentPage = response.data.current_page;
        this.lastPage = response.data.last_page;
        this.perPage = response.data.per_page;
        this.totalClients = response.data.total;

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

        const currentBackendEnabledStatus = this.clients[clientIndex].enabled;
        const newBackendEnabledStatus = !currentBackendEnabledStatus;

        await apiClient.patch(`/clients/toggle/${clientId}`);

        this.clients[clientIndex].enabled = newBackendEnabledStatus;
        this.clients[clientIndex].is_active = newBackendEnabledStatus;

        return { success: true, message: `Cliente ${this.clients[clientIndex].name} foi ${newBackendEnabledStatus ? 'ativado' : 'inativado'} com sucesso!` };
      } catch (error) {
        console.error('Erro ao alterar status:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao alterar status do cliente.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    async deleteClient(clientId) {
      this.loading = true;
      this.error = null;
      // Removido o confirm() daqui para ser tratado no componente
      try {
        await apiClient.delete(`/clients/${clientId}`);

        this.clients = this.clients.filter(c => c.id !== clientId);
        return { success: true, message: 'Cliente deletado com sucesso!' };
      } catch (error) {
        console.error('Erro ao deletar cliente:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao deletar cliente.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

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

        if (!newScreenData || !newScreenData.id || !newScreenData.username || !newScreenData.password) {
          throw new Error('Backend não retornou dados completos da nova tela (id, username, password) na propriedade "data".');
        }

        const clientIndex = this.clients.findIndex(c => c.id === clientId);

        if (clientIndex !== -1) {
          const updatedClient = { ...this.clients[clientIndex] };
          if (!updatedClient.screens) {
            updatedClient.screens = [];
          }
          updatedClient.screens.push(newScreenData);
          this.clients[clientIndex] = updatedClient;

          if (this.selectedClient && this.selectedClient.id === clientId) {
            this.selectedClient = { ...this.selectedClient };
            this.selectedClient.screens.push(newScreenData);
          }
        }
        return { success: true, message: 'Nova tela adicionada com sucesso!' };

      } catch (error) {
        console.error('Erro ao adicionar nova tela:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao adicionar nova tela.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    async deleteScreen(clientId, screenIdToDelete) {
      this.loading = true;
      this.error = null;
      // Removido o confirm() daqui para ser tratado no componente
      try {
        await apiClient.delete(`/screens/${screenIdToDelete}`);

        const clientIndex = this.clients.findIndex(c => c.id === clientId);
        if (clientIndex !== -1) {
          const updatedClient = { ...this.clients[clientIndex] };
          updatedClient.screens = updatedClient.screens.filter(s => s.id !== screenIdToDelete);
          this.clients[clientIndex] = updatedClient;

          if (this.selectedClient && this.selectedClient.id === clientId) {
            this.selectedClient = { ...this.selectedClient };
            this.selectedClient.screens = this.selectedClient.screens.filter(s => s.id !== screenIdToDelete);
          }
        }
        return { success: true, message: 'Tela excluída com sucesso!' };

      } catch (error) {
        console.error('Erro ao excluir tela:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao excluir tela.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    async addClient(clientData) {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.post('/clients', clientData);
        const newClient = response.data;

        this.clients.push({
          ...newClient,
          is_active: true, // Força a exibição como ativo no frontend
        });
        return { success: true, message: 'Cliente adicionado com sucesso!' };
      } catch (error) {
        console.error('Erro ao adicionar cliente:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao adicionar cliente.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    async updateClient(clientId, clientData) {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.patch(`/clients/${clientId}`, clientData);
        const updatedClientData = response.data;

        const index = this.clients.findIndex(c => c.id === clientId);
        if (index !== -1) {
          const currentClientInStore = this.clients[index];

          let clientToUpdate = {
            ...currentClientInStore,
            ...updatedClientData,
          };

          if (currentClientInStore.is_active === true && clientToUpdate.enabled === false) {
            clientToUpdate.enabled = true;
            clientToUpdate.is_active = true;
          } else {
            clientToUpdate.is_active = clientToUpdate.enabled;
          }

          this.clients[index] = clientToUpdate;
          return { success: true, message: 'Cliente atualizado com sucesso!' };
        } else {
          console.warn(`Cliente com ID ${clientId} não encontrado no estado local para atualização. Refetching.`);
          // Refetch completo para garantir consistência após uma atualização
          this.fetchClients(this.currentPage, this.perPage, this.searchTerm || '');
          return { success: true, message: 'Cliente atualizado com sucesso, a lista será recarregada.' };
        }
      } catch (error) {
        console.error('Erro ao atualizar cliente:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao atualizar cliente.';
        return { success: false, message: this.error };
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
