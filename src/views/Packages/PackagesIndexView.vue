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
          <!-- Ações ATUALIZADAS: botões de ícone com tooltips -->
          <td class="actions-cell">
            <button @click="openEditPackageModal(pkg.id)" v-tooltip.top="'Editar Pacote'" class="action-icon-button">
              <span class="icon-edit"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></span>
            </button>
            <button @click="confirmDeletePackage(pkg.id)" v-tooltip.top="'Deletar Pacote'" class="danger-action action-icon-button">
              <span class="icon-trash"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></span>
            </button>
          </td>
        </tr>
        </tbody>
      </table>
    </div>

    <!-- Componente Toast do PrimeVue para mensagens gerais (sucesso, erro, alerta) -->
    <Toast />

    <!-- Componente Toast do PrimeVue para confirmações (com botões Sim/Não) -->
    <Toast group="confirm" position="center">
      <template #message="slotProps">
        <div class="flex flex-column p-4" style="flex: 1">
          <div class="text-center">
            <i class="pi pi-exclamation-triangle" style="font-size: 3rem; color: var(--p-orange-500);"></i>
            <h4 class="mt-3 text-lg font-semibold">{{ slotProps.message.summary }}</h4>
            <p class="mb-4">{{ slotProps.message.detail }}</p>
          </div>
          <div class="flex gap-2 justify-content-center">
            <button @click="onConfirm(slotProps.message.data)" class="p-button p-button-danger p-button-sm">Sim</button>
            <button @click="onReject()" class="p-button p-button-text p-button-sm">Não</button>
          </div>
        </div>
      </template>
    </Toast>

    <!-- Dialog para Adicionar/Editar Pacote (substitui o modal customizado) -->
    <Dialog
      v-model:visible="showPackageModal"
      modal
      :header="editingPackageId ? 'Editar Pacote' : 'Adicionar Novo Pacote'"
      :style="{ width: '50vw' }"
      :breakpoints="{'960px': '75vw', '641px': '100vw'}"
    >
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
      <template #footer>
        <div class="modal-footer">
          <button @click="showPackageModal = false" type="button" class="cancel-button" :disabled="packagesStore.loading">Cancelar</button>
          <button @click="savePackage" type="submit" class="save-button" :disabled="packagesStore.loading">
            <span v-if="packagesStore.loading">Salvando...</span>
            <span v-else>Salvar</span>
          </button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, watch } from 'vue';
import { usePackagesStore } from '@/stores/packages';
import { useBouquetsStore } from '@/stores/bouquets';
import { storeToRefs } from 'pinia';
import { useToast } from 'primevue/usetoast'; // Importe useToast
import Dialog from 'primevue/dialog'; // Importe Dialog
import Toast from 'primevue/toast';

const packagesStore = usePackagesStore();
const bouquetsStore = useBouquetsStore();
const toast = useToast(); // Instância do toast

const { selectedPackage } = storeToRefs(packagesStore);

const showPackageModal = ref(false);
const editingPackageId = ref(null);

const packageForm = reactive({
  name: '',
  selectedBouquetIds: [],
});

onMounted(() => {
  packagesStore.fetchPackages();
  bouquetsStore.fetchBouquets();
});

watch(selectedPackage, (newVal) => {
  if (newVal) {
    packageForm.name = newVal.name;
    packageForm.selectedBouquetIds = newVal.bouquets ? newVal.bouquets.map(b => b.id) : [];
  } else {
    packageForm.name = '';
    packageForm.selectedBouquetIds = [];
  }
}, { immediate: true });

// Watcher para limpar o formulário e o selectedPackage no store quando o modal fecha
watch(showPackageModal, (newValue) => {
  if (!newValue) { // Se newValue é false (modal fechou)
    editingPackageId.value = null; // Garante que o modo seja de adição na próxima abertura
    packagesStore.clearSelectedPackage(); // Limpa o pacote selecionado no store
    packageForm.name = ''; // Limpa o formulário
    packageForm.selectedBouquetIds = [];
  }
});

const openAddPackageModal = () => {
  // A limpeza já é feita pelo watcher ao fechar, mas podemos garantir aqui também
  editingPackageId.value = null;
  packageForm.name = '';
  packageForm.selectedBouquetIds = [];
  showPackageModal.value = true;
};

const openEditPackageModal = async (packageId) => {
  editingPackageId.value = packageId;
  showPackageModal.value = true;
  await packagesStore.showPackage(packageId);
};

// Funções para Toast de Confirmação
const confirmDeletePackage = (packageId) => {
  toast.add({
    severity: 'warn',
    summary: 'Confirmação de Exclusão',
    detail: `Tem certeza que deseja deletar o pacote com ID: ${packageId}? Essa ação é irreversível!`,
    group: 'confirm',
    life: 10000,
    data: {
      action: 'deletePackage',
      packageId: packageId
    }
  });
};

const onConfirm = async (data) => {
  toast.removeGroup('confirm');

  if (data.action === 'deletePackage') {
    const result = await packagesStore.deletePackage(data.packageId); // Assumindo que deletePackage retorna { success, message }
    if (result.success) {
      toast.add({ severity: 'success', summary: 'Sucesso', detail: result.message, life: 3000 });
      packagesStore.fetchPackages(); // Refresca a lista após a exclusão
    } else {
      toast.add({ severity: 'error', summary: 'Erro', detail: result.message, life: 5000 });
    }
  }
};

const onReject = () => {
  toast.removeGroup('confirm');
};


const savePackage = async () => {
  if (!packageForm.name) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'O nome do pacote é obrigatório.', life: 3000 });
    return;
  }

  let result;
  if (editingPackageId.value) {
    // Modo de Edição
    result = await packagesStore.updatePackage(
      editingPackageId.value,
      packageForm.name,
      packageForm.selectedBouquetIds
    );
  } else {
    // Modo de Adição
    result = await packagesStore.addPackage(
      packageForm.name,
      packageForm.selectedBouquetIds
    );
  }

  if (result.success) {
    showPackageModal.value = false; // Fecha o modal
    toast.add({ severity: 'success', summary: 'Sucesso', detail: result.message, life: 3000 });
    packagesStore.fetchPackages(); // Atualiza a lista de pacotes
  } else {
    toast.add({ severity: 'error', summary: 'Erro', detail: result.message, life: 5000 });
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

/* NOVO: Estilos para a célula de ações (mesmos do ClientIndexView) */
.actions-cell {
  position: relative;
  width: auto; /* Permite que a largura se ajuste ao conteúdo */
  display: flex; /* Transforma a célula em um container flex */
  gap: 8px; /* Espaçamento entre os botões */
  justify-content: flex-start; /* Alinha os botões ao início da célula */
  align-items: center; /* Centraliza os botões verticalmente */
}

/* NOVO: Estilos para os botões de ícone (mesmos do ClientIndexView) */
.action-icon-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px; /* Ajuste o padding para o tamanho do botão */
  border-radius: 50%; /* Torna o botão circular */
  transition: background-color 0.2s;
  display: flex; /* Para centralizar o SVG dentro do botão */
  justify-content: center;
  align-items: center;
  width: 32px; /* Define largura e altura fixas para botões quadrados/redondos */
  height: 32px;
  flex-shrink: 0; /* Previne que os botões encolham em telas pequenas */
}

.action-icon-button:hover {
  background-color: #f0f0f0; /* Fundo padrão ao passar o mouse */
}

.action-icon-button svg {
  width: 18px; /* Tamanho do ícone dentro do botão */
  height: 18px;
  color: #888; /* Cor padrão do ícone */
}

/* Sobrescreve estilos para botões de ação perigosa */
.action-icon-button.danger-action:hover {
  background-color: #ffeaea; /* Fundo de hover para ações perigosas */
}
.action-icon-button.danger-action svg {
  color: #dc3545; /* Cor do ícone para ações perigosas */
}

/* REMOVIDOS: Estilos de dropdown que não são mais necessários */
/* .action-dropdown-container { ... } */
/* .action-button { ... } */
/* .dropdown-content { ... } */


/* Estilos do Modal (AGORA PARA PRIME VUE DIALOG) */
/* Os estilos .modal-overlay, .modal-content, @keyframes fadeInScaleUp
   NÃO SÃO MAIS NECESSÁRIOS, pois o PrimeVue Dialog cuida disso.
   Você pode ter estilos globais para p-dialog ou sobrescrever aqui. */

.modal-header { /* PrimeVue Dialog tem seu próprio header, este é redundante */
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

.close-modal-button { /* PrimeVue Dialog tem seu próprio botão de fechar */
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

/* Estes classes .modal-body e .modal-footer são mantidas no HTML para seus estilos */
/* O PrimeVue Dialog tem as classes .p-dialog-content e .p-dialog-footer para customização */
.modal-body {
  flex-grow: 1;
  overflow-y: auto;
  padding-right: 10px; /* Para acomodar a barra de rolagem */
  margin-bottom: 20px;
}

.modal-footer {
  padding-top: 15px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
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

  .modal-content { /* Este estilo não é mais aplicado ao Dialog do PrimeVue diretamente */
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
