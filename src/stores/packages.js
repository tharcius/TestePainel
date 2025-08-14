import { defineStore } from 'pinia';
import apiClient from '@/api/axios';

export const usePackagesStore = defineStore('packages', {
  state: () => ({
    packages: [], // Array para armazenar todos os pacotes
    selectedPackage: null, // Para armazenar os detalhes de um único pacote (ex: em uma view de edição)
    loading: false, // Indicador de carregamento para as operações
    error: null, // Para armazenar mensagens de erro
  }),

  getters: {
    // Retorna um pacote específico pelo ID
    getPackageById: (state) => (id) => {
      return state.packages.find(pkg => pkg.id === id);
    },
  },

  actions: {
      async fetchPackages() {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.get('/packages');
        // Os dados dos pacotes estão aninhados em 'response.data.data'
        this.packages = response.data.data;
      } catch (error) {
        console.error('Error fetching packages:', error);
        // Tratamento de erro com Axios: 'error.response.data.message' para mensagens do backend
        this.error = error.response?.data?.message || error.message || 'Unknown error fetching packages.';
      } finally {
        this.loading = false;
      }
    },

    /**
     * Adiciona um novo pacote.
     * POST {{baseUrl}}/packages
     * Payload: { "name": "Pacote SBT", "bouquets": [1,3] }
     * Retorno: { "id": 2, "name": "Pacote SBT" } (sem bouquets)
     */
    async addPackage(name, bouquetIds) {
      this.loading = true;
      this.error = null;
      try {
        const payload = {
          name: name,
          bouquets: bouquetIds // Espera um array de IDs de bouquets
        };
        const response = await apiClient.post('/packages', payload);

        // O backend retorna apenas o ID e o nome. 'bouquets' não é incluído.
        const newPackageData = response.data;

        // Para consistência no frontend, adiciona um array vazio de bouquets
        // Se a aplicação exigir os bouquets reais, uma requisição showPackage(id) seria necessária aqui.
        const packageToAdd = {
          ...newPackageData,
          bouquets: [], // Adiciona a propriedade 'bouquets' vazia
        };

        this.packages.push(packageToAdd); // Adiciona o novo pacote ao estado local
        alert(`Package '${newPackageData.name}' added successfully!`);
        return newPackageData.id; // Retorna o ID do pacote recém-criado
      } catch (error) {
        console.error('Error adding package:', error);
        this.error = error.response?.data?.message || error.message || 'Unknown error adding package.';
        alert(`Error adding package: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    /**
     * Busca os detalhes de um único pacote pelo ID.
     * GET {{baseUrl}}/packages/{id}
     * Retorno: { "data": { ...package_details... } }
     */
    async showPackage(id) {
      this.loading = true;
      this.error = null;
      this.selectedPackage = null; // Limpa a seleção anterior
      try {
        const response = await apiClient.get(`/packages/${id}`);
        // Os detalhes do pacote estão aninhados em 'response.data.data'
        this.selectedPackage = response.data.data;
        return this.selectedPackage; // Retorna o pacote para uso no componente
      } catch (error) {
        console.error(`Error fetching package with ID ${id}:`, error);
        this.error = error.response?.data?.message || error.message || `Unknown error fetching package with ID ${id}.`;
      } finally {
        this.loading = false;
      }
    },

    /**
     * Atualiza um pacote existente.
     * PATCH {{baseUrl}}/packages/{id}
     * Payload: { "name": "Canais Record", "bouquets": [3] }
     * Retorno: { "id": 1, "name": "Canais Record", "bouquets": [...] }
     */
    async updatePackage(id, name, bouquetIds) {
      this.loading = true;
      this.error = null;
      try {
        const payload = {
          name: name,
          bouquets: bouquetIds // Espera um array de IDs de bouquets
        };
        const response = await apiClient.patch(`/packages/${id}`, payload);

        // O backend retorna o pacote atualizado, incluindo os bouquets como objetos
        const updatedPackageData = response.data;

        // Encontra o índice do pacote na lista e o atualiza
        const index = this.packages.findIndex(pkg => pkg.id === id);
        if (index !== -1) {
          // Atualiza o objeto existente na lista com os novos dados
          this.packages[index] = { ...this.packages[index], ...updatedPackageData };
          // Se o pacote atualizado for o 'selectedPackage', atualiza-o também
          if (this.selectedPackage && this.selectedPackage.id === id) {
            this.selectedPackage = { ...this.selectedPackage, ...updatedPackageData };
          }
        } else {
          // Caso o pacote não esteja na lista (ex: foi carregado individualmente), adiciona-o
          this.packages.push(updatedPackageData);
        }
        alert(`Package '${updatedPackageData.name}' updated successfully!`);
      } catch (error) {
        console.error(`Error updating package with ID ${id}:`, error);
        this.error = error.response?.data?.message || error.message || `Unknown error updating package with ID ${id}.`;
        alert(`Error updating package: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    /**
     * Deleta um pacote existente.
     * DELETE {{baseUrl}}/packages/{id}
     * Retorno: 204 No Content
     */
    async deletePackage(id) {
      this.loading = true;
      this.error = null;
      if (!confirm(`Are you sure you want to delete package with ID: ${id}?`)) {
        this.loading = false;
        return;
      }
      try {
        await apiClient.delete(`/packages/${id}`);
        // Remove o pacote do estado local
        this.packages = this.packages.filter(pkg => pkg.id !== id);
        alert(`Package with ID ${id} deleted successfully!`);
      } catch (error) {
        console.error(`Error deleting package with ID ${id}:`, error);
        this.error = error.response?.data?.message || error.message || `Unknown error deleting package with ID ${id}.`;
        alert(`Error deleting package: ${this.error}`);
      } finally {
        this.loading = false;
      }
    },

    /**
     * Limpa o pacote selecionado do estado.
     */
    clearSelectedPackage() {
      this.selectedPackage = null;
    }
  },
});
