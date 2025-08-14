<template>
  <div class="packages-content-wrapper">
    <h1 class="page-title">Gerenciamento de Pacotes</h1>

    <div class="actions-bar">
      <button @click="openAddPackageModal" class="add-button">
        <span class="icon-plus-circle">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>
        </span>
        Adicionar Novo Pacote
      </button>
    </div>

    <!-- Tabela de Pacotes -->
    <div class="packages-table-wrapper">
      <div v-if="packagesStore.loading" class="loading-indicator">Carregando pacotes...</div>
      <div v-else-if="packagesStore.error" class="error-indicator">
        Erro ao carregar pacotes: {{ packagesStore.error }}. Por favor, tente novamente.
      </div>
      <table v-else class="packages-table">
        <thead>
        <tr>
          <th>ID</th>
          <th>Nome</th>
          <th>Bouquets Associados</th>
          <th>Ações</th>
        </tr>
        </thead>
        <tbody>
        <tr v-if="packagesStore.packages.length === 0">
          <td colspan="4" class="no-data">Nenhum pacote encontrado.</td>
        </tr>
        <tr v-else v-for="pkg in packagesStore.packages" :key="pkg.id">
          <td>{{ pkg.id }}</td>
          <td>{{ pkg.name }}</td>
          <td>
              <span v-if="pkg.bouquets && pkg.bouquets.length > 0">
                {{ pkg.bouquets.map(b => b.name).join(', ') }}
              </span>
            <span v-else>Nenhum</span>
          </td>
          <td class="actions-cell">
            <div class="action-dropdown-container">
              <button class="action-button">
                  <span class="icon-dots">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
                  </span>
              </button>
              <div class="dropdown-content">
                <button @click="openEditPackageModal(pkg.id)">
                  <span class="icon-edit"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></span>
                  Editar
                </button>
                <button @click="packagesStore.deletePackage(pkg.id)" class="danger-action">
                  <span class="icon-trash"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></span>
                  Deletar
                </button>
              </div>
            </div>
          </td>
        </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal para Adicionar/Editar Pacote -->
    <div v-if="showPackageModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ editingPackageId ? 'Editar Pacote' : 'Adicionar Novo Pacote' }}</h3>
          <button @click="closePackageModal" class="close-modal-button">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="savePackage">
            <div class="form-group">
              <label for="packageName">Nome do Pacote:</label>
              <input type="text" id="packageName" v-model="packageForm.name" required />
            </div>

            <div class="form-group">
              <label>Bouquets:</label>
              <div v-if="bouquetsStore.loading" class="checkbox-loading">Carregando bouquets...</div>
              <div v-else-if="bouquetsStore.error" class="checkbox-error">{{ bouquetsStore.error }}</div>
              <div v-else class="bouquets-checkbox-group">
                <div v-for="bouquet in bouquetsStore.bouquets" :key="bouquet.id" class="checkbox-item">
                  <input
                    type="checkbox"
                    :id="`bouquet-${bouquet.id}`"
                    :value="bouquet.id"
                    v-model="packageForm.selectedBouquetIds"
                  />
                  <label :for="`bouquet-${bouquet.id}`">{{ bouquet.name }}</label>
                </div>
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button @click="closePackageModal" type="button" class="cancel-button" :disabled="packagesStore.loading">Cancelar</button>
          <button @click="savePackage" type="submit" class="save-button" :disabled="packagesStore.loading">
            <span v-if="packagesStore.loading">Salvando...</span>
            <span v-else>Salvar</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, watch } from 'vue';
import { usePackagesStore } from '@/stores/packages';
import { useBouquetsStore } from '@/stores/bouquets'; // Importe o novo store de bouquets
import { storeToRefs } from 'pinia';

const packagesStore = usePackagesStore();
const bouquetsStore = useBouquetsStore(); // Instância do store de bouquets

const { selectedPackage } = storeToRefs(packagesStore); // Para reagir a selectedPackage no store

const showPackageModal = ref(false);
const editingPackageId = ref(null); // null para adição, ID para edição

// Formulário reativo para os dados do pacote
const packageForm = reactive({
  name: '',
  selectedBouquetIds: [], // Array de IDs dos bouquets selecionados
});

// Ao montar o componente, busca todos os pacotes e todos os bouquets
onMounted(() => {
  packagesStore.fetchPackages();
  bouquetsStore.fetchBouquets(); // Busca os bouquets
});

// Observa mudanças em packagesStore.selectedPackage para preencher o formulário
// quando um pacote é carregado para edição.
watch(selectedPackage, (newVal) => {
  if (newVal) {
    packageForm.name = newVal.name;
    // Garante que os IDs são números para a comparação do checkbox
    packageForm.selectedBouquetIds = newVal.bouquets ? newVal.bouquets.map(b => b.id) : [];
  } else {
    // Limpa o formulário quando selectedPackage se torna nulo (após fechar modal, por exemplo)
    packageForm.name = '';
    packageForm.selectedBouquetIds = [];
  }
}, { immediate: true }); // Executa a função imediatamente ao observar pela primeira vez

const openAddPackageModal = () => {
  editingPackageId.value = null;
  packageForm.name = ''; // Limpa o nome para o novo pacote
  packageForm.selectedBouquetIds = []; // Limpa os bouquets selecionados
  showPackageModal.value = true;
};

const openEditPackageModal = async (packageId) => {
  editingPackageId.value = packageId;
  showPackageModal.value = true;
  await packagesStore.showPackage(packageId); // Carrega os detalhes do pacote no store.selectedPackage
  // O watcher acima irá preencher o packageForm quando selectedPackage for atualizado.
};

const closePackageModal = () => {
  showPackageModal.value = false;
  editingPackageId.value = null;
  packagesStore.clearSelectedPackage(); // Limpa o pacote selecionado no store
  packageForm.name = ''; // Garante que o formulário seja limpo ao fechar
  packageForm.selectedBouquetIds = [];
};

const savePackage = async () => {
  if (!packageForm.name) {
    alert('O nome do pacote é obrigatório.');
    return;
  }

  if (editingPackageId.value) {
    // Modo de Edição
    await packagesStore.updatePackage(
      editingPackageId.value,
      packageForm.name,
      packageForm.selectedBouquetIds
    );
  } else {
    // Modo de Adição
    await packagesStore.addPackage(
      packageForm.name,
      packageForm.selectedBouquetIds
    );
  }

  // Se a operação foi bem-sucedida, feche o modal.
  // A atualização da tabela deve ser tratada pela reatividade do Pinia.
  // Caso deseje forçar um refresh completo da tabela: packagesStore.fetchPackages();
  if (!packagesStore.error) { // Só fecha se não houve erro
    closePackageModal();
  }
};
</script>

<style scoped>
/* Estilos gerais da página */
.packages-content-wrapper {
  padding: 25px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  margin: 20px;
  flex-grow: 1;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin-bottom: 25px;
}

.actions-bar {
  margin-bottom: 25px;
  display: flex;
  justify-content: flex-end;
}

.add-button {
  background-color: #28a745;
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;
}

.add-button:hover {
  background-color: #218838;
}

.add-button .icon-plus-circle svg {
  width: 20px;
  height: 20px;
  color: #fff;
}


/* Estilos da Tabela de Pacotes */
.packages-table-wrapper {
  border-radius: 8px;
  overflow-x: auto;
  min-height: 95%;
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
}

.packages-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 700px;
}

.packages-table th,
.packages-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.packages-table th {
  background-color: #f8f9fa;
  font-size: 14px;
  font-weight: 600;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.packages-table tbody tr:last-child td {
  border-bottom: none;
}

.packages-table td {
  font-size: 15px;
  color: #444;
  vertical-align: middle;
}

.no-data {
  text-align: center;
  padding: 30px;
  color: #777;
  font-style: italic;
}

/* Estilos para o dropdown de ações da tabela */
.actions-cell {
  position: relative;
  width: 80px;
}

.action-dropdown-container {
  position: relative;
  display: inline-block;
}

.action-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.action-button:hover {
  background-color: #f0f0f0;
}

.action-button .icon-dots svg {
  width: 20px;
  height: 20px;
  color: #888;
}

.dropdown-content {
  display: none;
  position: absolute;
  background-color: #fff;
  min-width: 160px;
  box-shadow: 0 8px 16px rgba(0,0,0,0.2);
  z-index: 100;
  right: 0;
  border-radius: 6px;
  overflow: hidden;
}

.action-dropdown-container:hover .dropdown-content,
.action-dropdown-container:focus-within .dropdown-content {
  display: block;
}

.dropdown-content button {
  color: #555;
  padding: 10px 15px;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  text-align: left;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.dropdown-content button:hover {
  background-color: #f0f0f0;
}

.dropdown-content button svg {
  width: 16px;
  height: 16px;
  color: #888;
}

.dropdown-content button.danger-action {
  color: #dc3545;
}
.dropdown-content button.danger-action svg {
  color: #dc3545;
}
.dropdown-content button.danger-action:hover {
  background-color: #ffeaea;
}

/* Estilos do Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(3px);
}

.modal-content {
  background-color: #fff;
  padding: 25px;
  border-radius: 10px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 550px;
  animation: fadeInScaleUp 0.3s ease-out forwards;
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

@keyframes fadeInScaleUp {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}

.modal-header h3 {
  font-size: 22px;
  font-weight: 600;
  color: #333;
}

.close-modal-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.close-modal-button:hover {
  background-color: #f0f0f0;
}

.close-modal-button svg {
  width: 24px;
  height: 24px;
  color: #888;
}

.modal-body {
  flex-grow: 1;
  overflow-y: auto;
  padding-right: 10px; /* Para acomodar a barra de rolagem */
  margin-bottom: 20px;
}

/* Estilos de Formulário */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #555;
}

.form-group input[type="text"] {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 15px;
  color: #333;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group input[type="text"]:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
}

/* Estilos para Checkboxes de Bouquets */
.bouquets-checkbox-group {
  display: flex;
  flex-wrap: wrap; /* Permite que os checkboxes quebrem a linha */
  gap: 15px; /* Espaçamento entre os checkboxes */
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  max-height: 200px; /* Limita a altura do grupo para rolagem se houver muitos */
  overflow-y: auto; /* Adiciona rolagem vertical */
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px; /* Espaçamento entre o checkbox e o label */
  white-space: nowrap; /* Impede que o label quebre a linha */
}

.checkbox-item input[type="checkbox"] {
  /* Estilos básicos para o checkbox, você pode customizar mais */
  width: 18px;
  height: 18px;
  accent-color: #007bff; /* Muda a cor do checkbox (modern browsers) */
  cursor: pointer;
}

.checkbox-item label {
  font-weight: 400; /* Labels dos checkboxes geralmente são mais leves */
  margin-bottom: 0; /* Remove margem inferior padrão de label de formulário */
  cursor: pointer;
  color: #333;
}

.checkbox-loading, .checkbox-error {
  text-align: center;
  padding: 20px;
  color: #777;
}
.checkbox-error {
  color: #dc3545;
}


.modal-footer {
  padding-top: 15px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-button {
  background-color: #6c757d;
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.cancel-button:hover {
  background-color: #5a6268;
}

.save-button {
  background-color: #007bff;
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.save-button:hover {
  background-color: #0056b3;
}

/* Responsividade Básica para telas menores */
@media (max-width: 768px) {
  .packages-content-wrapper {
    padding: 15px;
    margin: 15px;
  }

  .page-title {
    font-size: 24px;
    margin-bottom: 20px;
  }

  .packages-table-wrapper {
    padding: 15px;
  }

  .packages-table th,
  .packages-table td {
    padding: 10px 12px;
    font-size: 14px;
  }

  .modal-content {
    padding: 20px;
  }

  .modal-header h3 {
    font-size: 20px;
  }

  .close-modal-button svg {
    width: 20px;
    height: 20px;
  }

  .add-button {
    padding: 8px 15px;
    font-size: 14px;
  }

  .add-button .icon-plus-circle svg {
    width: 18px;
    height: 18px;
  }

  .bouquets-checkbox-group {
    flex-direction: column; /* Em telas menores, empilha os checkboxes */
    gap: 10px;
  }
}
</style>
