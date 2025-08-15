import { defineStore } from 'pinia';
import apiClient from '@/api/axios';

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
          is_active: client.enabled,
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

        const currentBackendEnabledStatus = this.clients[clientIndex].enabled;
        const newBackendEnabledStatus = !currentBackendEnabledStatus;

        await apiClient.get(`/clients/toggle/${clientId}`);

        this.clients[clientIndex].enabled = newBackendEnabledStatus;
        this.clients[clientIndex].is_active = newBackendEnabledStatus;

        alert(`Cliente ${this.clients[clientIndex].name} foi ${newBackendEnabledStatus ? 'ativado' : 'inativado'} com sucesso!`);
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
        await apiClient.delete(`/clients/${clientId}`);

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

    async addScreen(clientId, bouquetIds) {
      this.loading = true;
      this.error = null;

      const bouquetString = JSON.stringify(bouquetIds);
      const payload = {
        client_id: clientId,
        bouquet: bouquetString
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
        alert('Nova tela adicionada com sucesso!');

      } catch (error) {
        console.error('Erro ao adicionar nova tela:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao adicionar nova tela.';
        alert(`Erro ao adicionar nova tela: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    async deleteScreen(clientId, screenIdToDelete) {
      this.loading = true;
      this.error = null;
      if (!confirm(`Tem certeza que deseja excluir esta tela (ID: ${screenIdToDelete})?`)) {
        this.loading = false;
        return;
      }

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
        alert('Tela excluída com sucesso!');

      } catch (error) {
        console.error('Erro ao excluir tela:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao excluir tela.';
        alert(`Erro ao excluir tela: ${this.error}`);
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
        alert('Cliente adicionado com sucesso!');
      } catch (error) {
        console.error('Erro ao adicionar cliente:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao adicionar cliente.';
        alert(`Erro ao adicionar cliente: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    // --- NOVA AÇÃO: UPDATE CLIENT ---
    async updateClient(clientId, clientData) {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.patch(`/clients/${clientId}`, clientData);
        const updatedClientData = response.data; // Ou response.data.data se for aninhado

        // Encontra o cliente na lista e o atualiza
        const index = this.clients.findIndex(c => c.id === clientId);
        if (index !== -1) {
          // Atualiza o cliente existente no array
          this.clients[index] = {
            ...this.clients[index], // Mantém propriedades que não são atualizadas pelo payload
            ...updatedClientData,  // Aplica as atualizações do backend
            is_active: updatedClientData.enabled, // Garante que o status 'is_active' esteja correto
          };
          alert('Cliente atualizado com sucesso!');
        } else {
          // Se por algum motivo o cliente não for encontrado (ex: foi deletado por outro usuário)
          // considere refetchar a lista ou tratar de outra forma.
          console.warn(`Cliente com ID ${clientId} não encontrado no estado local para atualização.`);
          alert('Cliente atualizado com sucesso, mas a lista pode precisar ser recarregada.');
          this.fetchClients(); // Refetch para garantir consistência
        }
      } catch (error) {
        console.error('Erro ao atualizar cliente:', error);
        this.error = error.response?.data?.message || error.message || 'Erro ao atualizar cliente.';
        alert(`Erro ao atualizar cliente: ${this.error}`);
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
