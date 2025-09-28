<template>
  <div class="clients-content-wrapper">
    <h1 class="page-title">Gerenciamento de Clientes</h1>

    <!-- Barra de Busca e Botão Adicionar Cliente -->
    <div class="header-actions-bar">
      <div class="search-bar-wrapper">
        <span class="search-icon">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        </span>
        <input
          type="text"
          placeholder="Buscar por nome ou telefone..."
          v-model="searchTerm"
          class="search-input"
        />
      </div>
      <button @click="openAddClientModal" class="add-button">
        <span class="icon-plus-circle"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg></span>
        Adicionar Cliente
      </button>
    </div>

    <!-- Tabela de Clientes -->
    <div class="clients-table-wrapper">
      <div v-if="clientsStore.loading" class="loading-indicator">Carregando clientes...</div>
      <div v-else-if="clientsStore.error" class="error-indicator">
        Erro ao carregar clientes: {{ clientsStore.error }}. Por favor, tente novamente.
      </div>
      <table v-else class="clients-table">
        <thead>
        <tr>
          <th>Nome</th>
          <th>Telefone</th>
          <th>Status</th>
          <th>Telas</th>
          <th>Ações</th>
        </tr>
        </thead>
        <tbody>
        <tr v-if="filteredClients.length === 0">
          <td colspan="5" class="no-data">Nenhum cliente encontrado.</td>
        </tr>
        <tr v-else v-for="client in filteredClients" :key="client.id">
          <td>{{ client.name }}</td>
          <td>{{ formatPhoneNumber(client.phone) || 'N/A' }}</td>
          <td>
              <span :class="[ 'status-badge', client.is_active ? 'active' : 'inactive' ]">
                {{ client.is_active ? 'Ativo' : 'Inativo' }}
              </span>
          </td>
          <td>
            <button @click="handleOpenScreensModal(client)" class="screens-button">
                <span class="icon-monitor">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 3H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h6v2H8v2h8v-2h-2v-2h6c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 13H4V5h16v11z"/></svg>
                </span>
              {{ client.screens.length }}
            </button>
          </td>
          <!-- Célula de Ações ATUALIZADA -->
          <td class="actions-cell">
            <button @click="handleEditClient(client)" v-tooltip.top="'Editar Cliente'" class="action-icon-button">
              <span class="icon-edit"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg></span>
            </button>
            <button @click="clientsStore.toggleClientStatus(client.id)" v-tooltip.top="client.is_active ? 'Inativar Cliente' : 'Ativar Cliente'" class="action-icon-button">
              <span class="icon-power"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3h-2v10h2V3zm4.55 1.55l-1.41 1.41A7.96 7.96 0 0120 12c0 4.41-3.59 8-8 8s-8-3.59-8-8c0-1.85.63-3.55 1.69-4.9l-1.42-1.42C3.21 6.55 2 9.17 2 12c0 5.52 4.48 10 10 10s10-4.48 10-10c0-2.83-1.18-5.45-3.45-7.38z"/></svg></span>
            </button>
            <button @click="confirmDeleteClient(client.id)" v-tooltip.top="'Deletar Cliente'" class="danger-action action-icon-button">
              <span class="icon-trash"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></span>
            </button>
            <button @click="handleOpenScreensModal(client)" v-tooltip.top="'Ver Telas'" class="action-icon-button">
              <span class="icon-monitor"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 3H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h6v2H8v2h8v-2h-2v-2h6c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 13H4V5h16v11z"/></svg></span>
            </button>
          </td>
        </tr>
        </tbody>
      </table>
    </div>

    <!-- Controles de Paginação -->
    <div v-if="clients.length > 0 && clientsStore.lastPage > 1" class="pagination-controls">
      <button
        @click="goToPage(clientsStore.currentPage - 1)"
        :disabled="clientsStore.currentPage === 1 || clientsStore.loading"
        class="pagination-button"
      >
        Anterior
      </button>
      <template v-for="page in clientsStore.lastPage" :key="page">
        <button
          @click="goToPage(page)"
          :class="[ 'pagination-button', { 'active-page': clientsStore.currentPage === page } ]"
          :disabled="clientsStore.loading"
        >
          {{ page }}
        </button>
      </template>
      <button
        @click="goToPage(clientsStore.currentPage + 1)"
        :disabled="clientsStore.currentPage === clientsStore.lastPage || clientsStore.loading"
        class="pagination-button"
      >
        Próxima
      </button>
      <span class="pagination-info">
        Página {{ clientsStore.currentPage }} de {{ clientsStore.lastPage }} (Total: {{ clientsStore.totalClients }})
      </span>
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

    <!-- Dialog para Telas (REMOVIDO onUpdate:visible) -->
    <Dialog
      v-model:visible="showScreensModal"
      modal
      :header="clientsStore.selectedClient ? 'Telas do Cliente: ' + clientsStore.selectedClient.name : 'Telas do Cliente'"
      :style="{ width: '50vw' }"
      :breakpoints="{'960px': '75vw', '641px': '100vw'}"
    >
      <div class="modal-body"> <!-- Mantido para aplicar estilos de overflow -->
        <div v-if="clientsStore.selectedClient && clientsStore.selectedClient.screens.length === 0" class="no-screens-message">
          Nenhuma tela cadastrada para este cliente.
        </div>
        <div v-else class="screens-list">
          <div v-for="screen in clientsStore.selectedClient.screens" :key="screen.id" class="screen-item">
            <div class="screen-details">
              <p><strong>Usuário:</strong> <span class="code-text">{{ screen.username }}</span></p>
              <p><strong>Senha:</strong> <span class="code-text">{{ screen.password }}</span></p>
            </div>
            <button @click="confirmDeleteScreen(clientsStore.selectedClient.id, screen.id)" class="delete-screen-button" title="Excluir Tela">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
            </button>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="modal-footer"> <!-- Mantido para aplicar estilos de layout -->
          <button
            @click="handleAddScreen"
            :disabled="clientsStore.loading"
            class="add-screen-button">
            <span v-if="clientsStore.loading">Adicionando...</span>
            <span v-else class="btn-with-icon">
              <span class="icon-plus-circle">
                <svg viewBox="0 0 24 24" fill="currentColor" ><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>
              </span>
              Adicionar Nova Tela
            </span>
          </button>
        </div>
      </template>
    </Dialog>

    <!-- Dialog para Adicionar Novo Cliente (REMOVIDO onUpdate:visible) -->
    <Dialog
      v-model:visible="showAddClientModal"
      modal
      header="Adicionar Novo Cliente"
      :style="{ width: '50vw' }"
      :breakpoints="{'960px': '75vw', '641px': '100vw'}"
    >
      <div class="modal-body">
        <form @submit.prevent="saveNewClient">
          <div class="form-group">
            <label for="clientNameAdd">Nome do Cliente:</label>
            <input type="text" id="clientNameAdd" v-model="clientForm.name" required />
          </div>

          <div class="form-group">
            <label for="paymentDateAdd">Dia de Pagamento (1-28):</label>
            <input type="number" id="paymentDateAdd" v-model.number="clientForm.payment_date" min="1" max="28" required />
          </div>

          <div class="form-group">
            <label for="clientPhoneAdd">Telefone (ex: (00) 90000-0000):</label>
            <input type="text" id="clientPhoneAdd" v-model="phoneInputAdd" @input="applyPhoneMaskAdd" placeholder="(00) 90000-0000" required />
          </div>

          <div class="form-group">
            <label for="clientPackageAdd">Pacote:</label>
            <select id="clientPackageAdd" v-model="clientForm.selectedPackageId" required>
              <option :value="null" disabled>Selecione um pacote</option>
              <option v-if="packagesStore.loading" disabled>Carregando pacotes...</option>
              <option v-else-if="packagesStore.error" disabled>{{ packagesStore.error }}</option>
              <option v-else v-for="pkg in packagesStore.packages" :key="pkg.id" :value="pkg.id">
                {{ pkg.name }}
              </option>
            </select>
          </div>

          <div v-if="clientForm.selectedPackageId && selectedPackageBouquets.length > 0" class="form-group">
            <label>Bouquets do Pacote Selecionado:</label>
            <div class="bouquets-display">
              {{ selectedPackageBouquets.map(b => b.name).join(', ') }}
            </div>
          </div>
          <div v-else-if="clientForm.selectedPackageId" class="form-group">
            <div class="bouquets-display">Nenhum bouquet associado a este pacote.</div>
          </div>
        </form>
      </div>
      <template #footer>
        <div class="modal-footer">
          <button @click="showAddClientModal = false" type="button" class="cancel-button" :disabled="clientsStore.loading">Cancelar</button>
          <button @click="saveNewClient" type="submit" class="save-button" :disabled="clientsStore.loading">
            <span v-if="clientsStore.loading">Adicionando...</span>
            <span v-else>Adicionar Cliente</span>
          </button>
        </div>
      </template>
    </Dialog>

    <!-- Dialog para Editar Cliente (REMOVIDO onUpdate:visible) -->
    <Dialog
      v-model:visible="showEditClientModal"
      modal
      :header="'Editar Cliente: ' + editClientForm.name"
      :style="{ width: '50vw' }"
      :breakpoints="{'960px': '75vw', '641px': '100vw'}"
    >
      <div class="modal-body">
        <form @submit.prevent="saveEditedClient">
          <div class="form-group">
            <label for="clientNameEdit">Nome do Cliente:</label>
            <input type="text" id="clientNameEdit" v-model="editClientForm.name" required />
          </div>

          <div class="form-group">
            <label for="paymentDateEdit">Dia de Pagamento (1-28):</label>
            <input type="number" id="paymentDateEdit" v-model.number="editClientForm.payment_date" min="1" max="28" required />
          </div>

          <div class="form-group">
            <label for="clientPhoneEdit">Telefone (ex: (00) 90000-0000):</label>
            <input type="text" id="clientPhoneEdit" v-model="phoneInputEdit" @input="applyPhoneMaskEdit" placeholder="(00) 90000-0000" required />
          </div>

          <div class="form-group">
            <label>Bouquets:</label>
            <div v-if="bouquetsStore.loading" class="bouquets-loading-message">Carregando bouquets...</div>
            <div v-else-if="bouquetsStore.error" class="bouquets-error-message">{{ bouquetsStore.error }}</div>
            <div v-else-if="bouquets.length === 0" class="bouquets-no-data-message">Nenhum bouquet disponível.</div>
            <div v-else class="bouquets-checkbox-group">
              <div v-for="bouquet in bouquets" :key="bouquet.id" class="bouquet-checkbox-item">
                <input
                  type="checkbox"
                  :id="'bouquet-' + bouquet.id"
                  :value="bouquet.id"
                  v-model="editClientForm.selectedBouquetIds"
                />
                <label :for="'bouquet-' + bouquet.id">{{ bouquet.name }}</label>
              </div>
            </div>
          </div>
        </form>
      </div>
      <template #footer>
        <div class="modal-footer">
          <button @click="showEditClientModal = false" type="button" class="cancel-button" :disabled="clientsStore.loading">Cancelar</button>
          <button @click="saveEditedClient" type="submit" class="save-button" :disabled="clientsStore.loading">
            <span v-if="clientsStore.loading">Salvando...</span>
            <span v-else>Salvar Alterações</span>
          </button>
        </div>
      </template>
    </Dialog>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive, watch } from 'vue';
import { useClientsStore } from '@/stores/clients';
import { usePackagesStore } from '@/stores/packages';
import { useUserStore } from '@/stores/user';
import { useBouquetsStore } from '@/stores/bouquets';
import { storeToRefs } from 'pinia';
import { useToast } from 'primevue/usetoast';
import Dialog from 'primevue/dialog';
import Toast from 'primevue/toast';

const clientsStore = useClientsStore();
const packagesStore = usePackagesStore();
const userStore = useUserStore();
const bouquetsStore = useBouquetsStore();
const toast = useToast();

// Desestrutura os estados dos stores para manter a reatividade
const { clients, loading, error, selectedClient, currentPage, lastPage, perPage, totalClients } = storeToRefs(clientsStore);
const { packages } = storeToRefs(packagesStore);
const { userId } = storeToRefs(userStore);
const { bouquets } = storeToRefs(bouquetsStore);

const searchTerm = ref('');
const showScreensModal = ref(false);
const showAddClientModal = ref(false);
const showEditClientModal = ref(false);

const clientForm = reactive({
  user_id: null,
  name: '',
  payment_date: 1,
  phone: '',
  selectedPackageId: null,
  bouquets: [],
});

const phoneInputAdd = ref('');

const editClientForm = reactive({
  id: null,
  name: '',
  payment_date: 1,
  phone: '',
  selectedBouquetIds: [],
});

const phoneInputEdit = ref('');

// Máscara de telefone para Adição
const applyPhoneMaskAdd = () => {
  let value = phoneInputAdd.value.replace(/\D/g, '');
  let maskedValue = '';
  if (value.length > 0) maskedValue += '(' + value.substring(0, 2);
  if (value.length > 2) maskedValue += ') ';
  if (value.length > 10) maskedValue += value.substring(2, 7) + '-' + value.substring(7, 11);
  else if (value.length > 6) maskedValue += value.substring(2, 6) + '-' + value.substring(6, 10);
  else maskedValue += value.substring(2);
  phoneInputAdd.value = maskedValue;
  clientForm.phone = value;
};

// Máscara de telefone para Edição
const applyPhoneMaskEdit = () => {
  let value = phoneInputEdit.value.replace(/\D/g, '');
  let maskedValue = '';
  if (value.length > 0) maskedValue += '(' + value.substring(0, 2);
  if (value.length > 2) maskedValue += ') ';
  if (value.length > 10) maskedValue += value.substring(2, 7) + '-' + value.substring(7, 11);
  else if (value.length > 6) maskedValue += value.substring(2, 6) + '-' + value.substring(6, 10);
  else maskedValue += value.substring(2);
  phoneInputEdit.value = maskedValue;
  editClientForm.phone = value;
};

// Função para formatar o número de telefone para exibição
const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber || String(phoneNumber).trim() === '' || String(phoneNumber).trim() === 'N/A') {
    return 'N/A';
  }

  // Remove tudo que não for dígito
  const digits = String(phoneNumber).replace(/\D/g, '');
  const length = digits.length;

  if (length === 10) { // Formato (DD) XXXX-XXXX (ex: (21) 3456-7890)
    return `(${digits.substring(0, 2)}) ${digits.substring(2, 6)}-${digits.substring(6, 10)}`;
  } else if (length === 11) { // Formato (DD) XXXXX-XXXX (ex: (11) 98765-4321)
    return `(${digits.substring(0, 2)}) ${digits.substring(2, 7)}-${digits.substring(7, 11)}`;
  } else if (length > 0) { // Para números que não se encaixam (ex: incompletos, internacionais)
    return phoneNumber; // Retorna o número original se não conseguir formatar como BR
  } else {
    return 'N/A'; // Se não houver dígitos válidos, retorna N/A
  }
};

// Observa a mudança do pacote selecionado (para o modal de adição)
watch(() => clientForm.selectedPackageId, (newPackageId) => {
  if (newPackageId !== null) {
    const selectedPkg = packages.value.find(pkg => pkg.id === newPackageId);
    if (selectedPkg && selectedPkg.bouquets) {
      clientForm.bouquets = selectedPkg.bouquets.map(b => b.id);
    } else {
      clientForm.bouquets = [];
    }
  } else {
    clientForm.bouquets = [];
  }
});

// Computed para exibir os nomes dos bouquets do pacote selecionado (para o modal de adição)
const selectedPackageBouquets = computed(() => {
  if (clientForm.selectedPackageId) {
    const selectedPkg = packages.value.find(pkg => pkg.id === clientForm.selectedPackageId);
    return selectedPkg ? selectedPkg.bouquets : [];
  }
  return [];
});


// Chama as actions dos stores para buscar os dados ao montar o componente
onMounted(async () => {
  // Busca clientes inicialmente na página 1, com o termo de busca atual
  clientsStore.fetchClients(1, clientsStore.perPage, searchTerm.value);
  packagesStore.fetchPackages();
  bouquetsStore.fetchBouquets();

  await userStore.fetchUser();

  if (userId.value) {
    clientForm.user_id = userId.value;
  } else {
    console.warn('User ID não disponível. Verifique a autenticação do usuário.');
    toast.add({ severity: 'warn', summary: 'Atenção', detail: 'Não foi possível obter o ID do usuário logado. Algumas funcionalidades podem não funcionar.', life: 5000 });
  }
});

// Observa o termo de busca para reiniciar a paginação
watch(searchTerm, (newSearchTerm) => {
  // Quando o termo de busca muda, volta para a primeira página
  clientsStore.fetchClients(1, clientsStore.perPage, newSearchTerm);
});

// Função para navegar entre as páginas
const goToPage = (pageNumber) => {
  // Garante que o número da página é válido e diferente da página atual
  if (pageNumber >= 1 && pageNumber <= clientsStore.lastPage && pageNumber !== clientsStore.currentPage) {
    clientsStore.fetchClients(pageNumber, clientsStore.perPage, searchTerm.value);
  }
};

// Filtro de Clientes (assumindo que o clientsStore.clients já vem paginado e filtrado do backend)
const filteredClients = computed(() => {
  return clients.value;
});

// Gerenciamento da Float Box de Telas
const handleOpenScreensModal = (client) => {
  clientsStore.setSelectedClient(client);
  showScreensModal.value = true;
};

// Removida handleCloseScreensModal, a lógica de clearSelectedClient vai para o watcher
// Removida closeAddClientModal e closeEditClientModal, suas lógicas vão para watchers ou diretas no click

// *** WATCHERS PARA LIMPEZA AO FECHAR MODAIS ***
// Watcher para showScreensModal: limpa o cliente selecionado quando o modal de telas fecha
watch(showScreensModal, (newValue) => {
  if (!newValue) { // Se newValue é false (modal fechou)
    clientsStore.clearSelectedClient();
  }
});

// Watcher para showEditClientModal: limpa o ID do cliente em edição quando o modal de edição fecha
watch(showEditClientModal, (newValue) => {
  if (!newValue) { // Se newValue é false (modal fechou)
    editClientForm.id = null;
    // O restante do reset do formulário de edição é feito em handleEditClient (ao abrir)
  }
});
// Para o showAddClientModal, o reset é feito em openAddClientModal (ao abrir),
// então um watcher para reset no fechamento não é estritamente necessário aqui,
// mas poderia ser adicionado para consistência se houvesse outras lógicas de limpeza.


// FUNÇÃO PARA CONFIRMAR EXCLUSÃO DE TELA VIA TOAST
const confirmDeleteScreen = (clientId, screenId) => {
  toast.add({
    severity: 'warn',
    summary: 'Confirmação de Exclusão',
    detail: `Tem certeza que deseja excluir esta tela (ID: ${screenId})?`,
    group: 'confirm', // Importante: usar o grupo 'confirm'
    life: 10000,
    data: {
      action: 'deleteScreen',
      clientId: clientId,
      screenId: screenId
    }
  });
};

// FUNÇÃO PARA CONFIRMAR EXCLUSÃO DE CLIENTE VIA TOAST
const confirmDeleteClient = (clientId) => {
  toast.add({
    severity: 'warn',
    summary: 'Confirmação de Exclusão',
    detail: `Tem certeza que deseja deletar o cliente com ID: ${clientId}? Essa ação é irreversível!`,
    group: 'confirm', // Importante: usar o grupo 'confirm'
    life: 10000,
    data: {
      action: 'deleteClient',
      clientId: clientId
    }
  });
};

// FUNÇÃO CHAMADA QUANDO O BOTÃO 'SIM' É CLICADO NO TOAST DE CONFIRMAÇÃO
const onConfirm = async (data) => {
  toast.removeGroup('confirm'); // Fecha o toast de confirmação

  if (data.action === 'deleteScreen') {
    const result = await clientsStore.deleteScreen(data.clientId, data.screenId);
    if (result.success) {
      toast.add({ severity: 'success', summary: 'Sucesso', detail: result.message, life: 3000 });
      // Não precisa re-fetch clients aqui, a tela do cliente deve ser atualizada reativamente
    } else {
      toast.add({ severity: 'error', summary: 'Erro', detail: result.message, life: 5000 });
    }
  } else if (data.action === 'deleteClient') {
    const result = await clientsStore.deleteClient(data.clientId);
    if (result.success) {
      toast.add({ severity: 'success', summary: 'Sucesso', detail: result.message, life: 3000 });
      // Após deletar um cliente, re-fetch para atualizar a tabela e a paginação
      clientsStore.fetchClients(clientsStore.currentPage, clientsStore.perPage, searchTerm.value);
    } else {
      toast.add({ severity: 'error', summary: 'Erro', detail: result.message, life: 5000 });
    }
  }
};

// FUNÇÃO CHAMADA QUANDO O BOTÃO 'NÃO' OU FECHAR É CLICADO NO TOAST DE CONFIRMAÇÃO
const onReject = () => {
  toast.removeGroup('confirm'); // Fechar o toast de confirmação
};


// Gerenciamento do Modal de Adicionar Cliente
const openAddClientModal = () => {
  // Reset do formulário ao abrir o modal
  clientForm.name = '';
  clientForm.payment_date = 1;
  clientForm.phone = '';
  phoneInputAdd.value = '';
  clientForm.selectedPackageId = null;
  clientForm.bouquets = [];

  if (userId.value) {
    clientForm.user_id = userId.value;
  }

  showAddClientModal.value = true;
};

const saveNewClient = async () => {
  if (!clientForm.user_id) {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'ID do usuário logado não encontrado. Não é possível adicionar o cliente.', life: 3000 });
    return;
  }
  if (!clientForm.name || !clientForm.phone || clientForm.selectedPackageId === null) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Por favor, preencha todos os campos obrigatórios (Nome, Telefone e Pacote).', life: 3000 });
    return;
  }
  if (clientForm.payment_date < 1 || clientForm.payment_date > 28) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'O dia de pagamento deve ser entre 1 e 28.', life: 3000 });
    return;
  }
  if (clientForm.bouquets.length === 0) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'O pacote selecionado não possui bouquets associados. Por favor, selecione outro pacote.', life: 3000 });
    return;
  }

  const payload = {
    user_id: clientForm.user_id,
    name: clientForm.name,
    payment_date: clientForm.payment_date,
    phone: phoneInputAdd.value.replace(/\D/g, ''), // Envia somente dígitos
    bouquets: clientForm.bouquets,
  };

  const result = await clientsStore.addClient(payload);

  if (result.success) {
    showAddClientModal.value = false; // Fecha o modal
    toast.add({ severity: 'success', summary: 'Sucesso', detail: result.message, life: 3000 });
    clientsStore.fetchClients(clientsStore.currentPage, clientsStore.perPage, searchTerm.value);
  } else {
    toast.add({ severity: 'error', summary: 'Erro', detail: result.message, life: 5000 });
  }
};


// Gerenciamento do Modal de Editar Cliente
const handleEditClient = (client) => {
  // Preenche o formulário ao abrir o modal
  editClientForm.id = client.id;
  editClientForm.name = client.name;
  editClientForm.payment_date = client.payment_date;
  editClientForm.phone = client.phone; // phoneInputEdit será preenchido pelo watch
  phoneInputEdit.value = client.phone; // Preenche o ref para a máscara

  editClientForm.selectedBouquetIds = client.bouquets ? client.bouquets.map(b => b.id) : [];

  showEditClientModal.value = true;
};

const saveEditedClient = async () => {
  if (!editClientForm.name || !editClientForm.phone) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Por favor, preencha o nome e o telefone do cliente.', life: 3000 });
    return;
  }
  if (editClientForm.payment_date < 1 || editClientForm.payment_date > 28) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'O dia de pagamento deve ser entre 1 e 28.', life: 3000 });
    return;
  }

  const payload = {
    name: editClientForm.name,
    phone: phoneInputEdit.value.replace(/\D/g, ''), // Envia somente dígitos
    payment_date: editClientForm.payment_date,
    bouquets: editClientForm.selectedBouquetIds,
  };

  const result = await clientsStore.updateClient(editClientForm.id, payload);

  if (result.success) {
    showEditClientModal.value = false; // Fecha o modal
    toast.add({ severity: 'success', summary: 'Sucesso', detail: result.message, life: 3000 });
    clientsStore.fetchClients(clientsStore.currentPage, clientsStore.perPage, searchTerm.value);
  } else {
    toast.add({ severity: 'error', summary: 'Erro', detail: result.message, life: 5000 });
  }
};

// NOVA FUNÇÃO: Manipula o clique do botão "Adicionar Nova Tela"
const handleAddScreen = async () => {
  if (!clientsStore.selectedClient) {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'Nenhum cliente selecionado para adicionar tela.', life: 3000 });
    return;
  }

  // Verifica se o cliente tem bouquets associados antes de tentar adicionar tela
  const clientBouquets = clientsStore.selectedClient.bouquets;
  if (!clientBouquets || clientBouquets.length === 0) {
    toast.add({ severity: 'warn', summary: 'Atenção', detail: 'O cliente selecionado não possui bouquets associados. Não é possível adicionar tela sem bouquets.', life: 5000 });
    return;
  }

  // Mapeia os IDs dos bouquets
  const bouquetIds = clientBouquets.map(b => b.id);

  // Chama a action do store e captura o resultado
  const result = await clientsStore.addScreen(clientsStore.selectedClient.id, bouquetIds);

  // Exibe o toast com base no resultado
  if (result.success) {
    toast.add({ severity: 'success', summary: 'Sucesso', detail: result.message, life: 3000 });
  } else {
    toast.add({ severity: 'error', summary: 'Erro', detail: result.message, life: 5000 });
  }
};

</script>

<style scoped>
/* Os estilos abaixo são os seus estilos CSS existentes, que foram mantidos.
   O PrimeVue Dialog adiciona suas próprias classes, então alguns estilos podem ser sobrescritos
   ou você pode precisar usar as classes do PrimeVue para customização mais granular. */

.clients-content-wrapper {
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

.header-actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  gap: 20px;
}

.search-bar-wrapper {
  flex-grow: 1;
  background-color: #f9f9f9;
  padding: 12px 20px;
  border-radius: 8px;
  border: 1px solid #eee;
  display: flex;
  align-items: center;
}

.search-icon svg {
  width: 20px;
  height: 20px;
  color: #888;
  margin-right: 10px;
}

.search-input {
  flex-grow: 1;
  border: none;
  outline: none;
  font-size: 16px;
  color: #333;
  padding: 5px 0;
  background-color: transparent;
}

.search-input::placeholder {
  color: #bbb;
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


.clients-table-wrapper {
  border-radius: 8px;
  overflow-x: auto;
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

.clients-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 700px;
}

.clients-table th,
.clients-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.clients-table th {
  background-color: #f8f9fa;
  font-size: 14px;
  font-weight: 600;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.clients-table tbody tr:last-child td {
  border-bottom: none;
}

.clients-table td {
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

.status-badge {
  display: inline-flex;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.active {
  background-color: #e6ffed;
  color: #28a745;
}

.status-badge.inactive {
  background-color: #ffeaea;
  color: #dc3545;
}

.screens-button {
  background-color: #eaf3ff;
  color: #007bff;
  border: 1px solid #cce0ff;
  padding: 6px 12px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
}

.screens-button:hover {
  background-color: #cce0ff;
  border-color: #a0c3e0;
}

.screens-button .icon-monitor svg {
  width: 16px;
  height: 16px;
  color: #007bff;
}

/* ATUALIZADO: Estilos para a célula de ações */
.actions-cell {
  position: relative;
  width: auto; /* Permite que a largura se ajuste ao conteúdo */
  display: flex; /* Transforma a célula em um container flex */
  gap: 8px; /* Espaçamento entre os botões */
  justify-content: flex-start; /* Alinha os botões ao início da célula */
  align-items: center; /* Centraliza os botões verticalmente */
}

/* NOVO: Estilos para os botões de ícone */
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

/* REMOVIDOS: Estilos relacionados ao dropdown que não serão mais usados */
/*
.action-dropdown-container { ... }
.action-button { ... } (agora substituída por .action-icon-button)
.dropdown-content { ... }
.dropdown-divider { ... }
*/

/* Estilos de Modal (reutilizados e adaptados para ambos os modais) */
/* ATENÇÃO: O PrimeVue Dialog adiciona suas próprias classes, então alguns estilos podem ser sobrescritos
   ou você pode precisar usar as classes do PrimeVue para customização mais granular. */
.modal-body { /* Esta classe é mantida no HTML para ser aplicada dentro do Dialog */
  flex-grow: 1;
  overflow-y: auto;
  padding-right: 10px; /* Para a barra de rolagem customizada */
  margin-bottom: 20px; /* Espaço antes do footer */
}

.modal-footer { /* Esta classe é mantida no HTML para ser aplicada dentro do Dialog */
  padding-top: 15px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}


/* Estilos específicos para o modal de Telas */
.no-screens-message {
  text-align: center;
  color: #777;
  padding: 40px 0;
  font-style: italic;
  font-size: 16px;
}

.screens-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.screen-item {
  background-color: #f9f9f9;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.screen-details p {
  margin: 0;
  font-size: 14px;
  color: #444;
}

.screen-details strong {
  font-weight: 600;
  color: #333;
}

.code-text {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
  background-color: #eaeaea;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
  color: #555;
}

.delete-screen-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.delete-screen-button:hover {
  background-color: #ffeaea;
}

.delete-screen-button svg {
  width: 20px;
  height: 20px;
  color: #dc3545;
}

/* Estilos de formulário gerais (para ambos os modais de formulário) */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #555;
}

.form-group input[type="text"],
.form-group input[type="number"],
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 15px;
  color: #333;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group input[type="text"]:focus,
.form-group input[type="number"]:focus,
.form-group select:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
}

.bouquets-display {
  background-color: #f0f0f0;
  border: 1px solid #e0e0e0;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 14px;
  color: #555;
  min-height: 40px;
  display: flex;
  align-items: center;
}

/* Estilos para o grupo de checkboxes de bouquets */
.bouquets-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 20px;
  padding: 10px 0;
  background-color: #f9f9f9;
  border: 1px solid #eee;
  border-radius: 6px;
  padding: 15px;
}

.bouquet-checkbox-item {
  display: flex;
  align-items: center;
  user-select: none;
}

.bouquet-checkbox-item input[type="checkbox"] {
  width: auto;
  height: 18px;
  width: 18px;
  margin-right: 8px;
  cursor: pointer;
  accent-color: #007bff;
}

.bouquet-checkbox-item label {
  margin-bottom: 0;
  cursor: pointer;
  font-weight: normal;
  color: #444;
}

.bouquets-loading-message,
.bouquets-error-message,
.bouquets-no-data-message {
  padding: 10px;
  text-align: center;
  color: #777;
  font-style: italic;
  font-size: 14px;
}
.bouquets-error-message {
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

.save-button, .add-screen-button {
  background-color: #007bff;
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
  height: 2.5rem;
}

.save-button:hover, .add-screen-button:hover {
  background-color: #0056b3;
}


/* Estilos para a Paginação */
.pagination-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 25px;
  gap: 8px;
  flex-wrap: wrap;
}

.pagination-button {
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  padding: 8px 14px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  color: #555;
  transition: background-color 0.2s, border-color 0.2s;
}

.pagination-button:hover:not(:disabled) {
  background-color: #e0e0e0;
  border-color: #ccc;
}

.pagination-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pagination-button.active-page {
  background-color: #007bff;
  color: #fff;
  border-color: #007bff;
}

.pagination-button.active-page:hover {
  background-color: #0056b3;
  border-color: #0056b3;
}

.pagination-info {
  margin-left: 15px;
  font-size: 14px;
  color: #777;
}


@media (max-width: 768px) {
  .clients-content-wrapper {
    padding: 15px;
    margin: 15px;
  }

  .page-title {
    font-size: 24px;
    margin-bottom: 20px;
  }

  .header-actions-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .search-bar-wrapper {
    padding: 10px 15px;
  }

  .search-input {
    font-size: 15px;
  }

  .add-button {
    width: 100%;
    justify-content: center;
  }

  .clients-table-wrapper {
    padding: 15px;
  }

  .clients-table th,
  .clients-table td {
    padding: 10px 12px;
    font-size: 14px;
  }

  .status-badge {
    padding: 4px 8px;
    font-size: 11px;
  }

  .screens-button {
    padding: 5px 10px;
    font-size: 13px;
  }

  .screens-button .icon-monitor svg {
    width: 14px;
    height: 14px;
  }

  .screen-item {
    flex-direction: column;
    align-items: flex-start;
    padding: 12px 15px;
    gap: 10px;
  }

  .screen-details p {
    font-size: 13px;
  }

  .code-text {
    font-size: 12px;
  }

  .add-screen-button {
    padding: 8px 15px;
    font-size: 14px;
  }

  .add-screen-button .icon-plus-circle svg {
    width: 18px;
    height: 18px;
  }

  .bouquets-checkbox-group {
    flex-direction: column;
    gap: 10px;
  }

  /* Responsive adjustments for pagination */
  .pagination-controls {
    justify-content: center;
    margin-top: 20px;
    gap: 5px;
  }
  .pagination-button {
    padding: 6px 10px;
    font-size: 12px;
  }
  .pagination-info {
    margin-left: 0;
    margin-top: 10px;
    width: 100%;
    text-align: center;
    font-size: 12px;
  }
}

.btn-with-icon {
  display: flex;
  align-items: center;
}

.btn-with-icon .icon-plus-circle {
  margin-right: 1rem;
}

.btn-with-icon .icon-plus-circle svg {
  height: 1.5rem;
  width: 1.5rem;
  margin-top: 0.5rem;
}
</style>
