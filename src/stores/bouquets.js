import { defineStore } from 'pinia';
import apiClient from '@/api/axios';

export const useBouquetsStore = defineStore('bouquets', {
  state: () => ({
    bouquets: [],
    loading: false,
    error: null,
  }),
  actions: {
    async fetchBouquets() {
      this.loading = true;
      this.error = null;
      try {
        const response = await apiClient.get('/bouquets');
        this.bouquets = response.data.data;
      } catch (error) {
        console.error('Error fetching bouquets:', error);
        this.error = error.response?.data?.message || error.message || 'Unknown error fetching bouquets.';
      } finally {
        this.loading = false;
      }
    },
  },
});
