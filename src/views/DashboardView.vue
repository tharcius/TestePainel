<template>
  <section class="dashboard-section">
    <div v-if="dashboardStore.loading" class="loading-indicator">Carregando dados do dashboard...</div>
    <div v-else-if="dashboardStore.error" class="error-indicator">
      Erro ao carregar dashboard: {{ dashboardStore.error }}. Por favor, tente novamente.
      <button @click="dashboardStore.fetchSummaryData()" class="retry-button">Tentar Novamente</button>
    </div>
    <div v-else>
      <div class="dashboard-header">
        <h2>MultiTelas - Resumo Geral</h2>
        <p>Visão geral dos dados principais do sistema.</p>
      </div>

      <div class="dashboard-cards">
        <!-- Cartão de Total de Clientes -->
        <div class="card">
          <h4>Total de Clientes</h4>
          <p class="card-value">{{ dashboardStore.summaryData.total_clients }}</p>
        </div>
        <!-- Cartão de Clientes Ativos -->
        <div class="card">
          <h4>Clientes Ativos</h4>
          <p class="card-value active-value">{{ dashboardStore.summaryData.active_clients }}</p>
        </div>
        <!-- Cartão de Clientes Inativos -->
        <div class="card">
          <h4>Clientes Inativos</h4>
          <p class="card-value inactive-value">{{ dashboardStore.summaryData.inactive_clients }}</p>
        </div>
        <!-- Exemplo de outros dados importantes do sistema -->
        <div class="card">
          <h4>Telas Ativas</h4>
          <p class="card-value active-value">{{ dashboardStore.summaryData.total_telas }}</p>
        </div>
        <div class="card">
          <h4>Licenças Disponíveis</h4>
          <p class="card-value">{{ dashboardStore.summaryData.available_licenses }}</p>
        </div>
        <div class="card">
          <h4>Último Login</h4>
          <p class="card-value">{{ timeSince(dashboardStore.summaryData.last_login_at) }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted } from 'vue';
import { useDashboardStore } from '@/stores/dashboard'; // Importa o store Pinia

// Instancia o store
const dashboardStore = useDashboardStore();

// --- Lógica de Carregamento de Dados ---
onMounted(() => {
  dashboardStore.fetchSummaryData(); // Chama a action do store para buscar os dados
});

// Função utilitária para formatar o tempo "há X minutos/horas/dias"
const timeSince = (dateString) => {
  if (!dateString) return 'N/A'; // Retorna N/A se a data for nula

  const date = new Date(dateString);
  const seconds = Math.floor((new Date() - date) / 1000);

  let interval = seconds / 31536000; // Anos
  if (interval > 1) return Math.floor(interval) + " anos atrás";

  interval = seconds / 2592000; // Meses
  if (interval > 1) return Math.floor(interval) + " meses atrás";

  interval = seconds / 86400; // Dias
  if (interval > 1) return Math.floor(interval) + " dias atrás";

  interval = seconds / 3600; // Horas
  if (interval > 1) return Math.floor(interval) + " horas atrás";

  interval = seconds / 60; // Minutos
  if (interval > 1) return Math.floor(interval) + " minutos atrás";

  return "agora mesmo"; // Se for menos de 1 minuto
};
</script>

<style scoped>
/* Os estilos específicos do conteúdo do dashboard permanecem os mesmos. */
.dashboard-section {
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  margin: 20px;
  flex-grow: 1;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 5px;
}

.dashboard-header p {
  font-size: 15px;
  color: #777;
}

.dashboard-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.card {
  background-color: #fff;
  padding: 25px;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  text-align: center;
  transition: transform 0.2s ease-in-out;
}

.card:hover {
  transform: translateY(-5px);
}

.card h4 {
  font-size: 16px;
  font-weight: 500;
  color: #555;
  margin-bottom: 15px;
}

.card-value {
  font-size: 38px;
  font-weight: 700;
  color: #333;
}

.active-value {
  color: #28a745;
}

.inactive-value {
  color: #dc3545;
}

.loading-indicator, .error-indicator {
  text-align: center;
  padding: 50px;
  font-size: 18px;
}
.loading-indicator {
  color: #777;
}
.error-indicator {
  color: #dc3545;
  background-color: #ffeaea;
  border-radius: 8px;
  border: 1px solid #dc3545;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.retry-button {
  background-color: #007bff;
  color: #fff;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.2s;
}
.retry-button:hover {
  background-color: #0056b3;
}


@media (max-width: 768px) {
  .dashboard-section {
    padding: 15px;
    margin: 15px;
  }

  .dashboard-header h2 {
    font-size: 20px;
  }

  .dashboard-header p {
    font-size: 14px;
  }

  .card {
    padding: 20px;
  }

  .card-value {
    font-size: 32px;
  }
}
</style>
