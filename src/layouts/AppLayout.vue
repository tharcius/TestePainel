<template>
  <div class="app-layout-container">
    <!-- Sidebar (Menu Lateral Esquerdo) -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <!-- Ícone do monitor (SVG inline) -->
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 3H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h6v2H8v2h8v-2h-2v-2h6c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 13H4V5h16v11z"/>
        </svg>
        <div>
          <h3>MultiTelas</h3>
          <p>Gestão de Telas</p>
        </div>
      </div>

      <nav class="sidebar-nav">
        <ul>
          <li :class="{ active: $route.path === '/dashboard' }">
            <router-link to="/dashboard">
              <!-- Ícone de gráfico (SVG inline) -->
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 11V3H8v8H2v10h20V11h-6zM10 5h4v6h-4V5zm-4 8h4v6H6v-6zm12 6h-4v-6h4v6z"/>
              </svg>
              MultiTelas
            </router-link>
          </li>
          <li :class="{ active: $route.path.startsWith('/clients') }"> <!-- Use startsWith para rotas filhas -->
            <router-link to="/clients">
              <!-- Ícone de usuários (SVG inline) -->
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-4 0c1.66 0 2.99-1.34 2.99-3S13.66 5 12 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-4 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm8 4h-8c-2.42 0-3.33 1.4-3.8 2.65-.2.53-.3.85-.2 1.35.1.5.3.8.7 1.05.5.3 1.1.4 1.8.4h6c.7 0 1.3-.1 1.8-.4.4-.25.6-.55.7-1.05.1-.5-.03-.82-.23-1.35C15.33 16.4 14.42 15 12 15zM12 13c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z"/>
              </svg>
              Clientes
            </router-link>
          </li>
          <!-- NOVO ITEM DE MENU PARA PACOTES -->
          <li :class="{ active: $route.path.startsWith('/packages') }">
            <router-link to="/packages">
              <!-- Ícone de Pacotes/Caixa (SVG inline) -->
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6-2h-4v2h4V4zm6 15H4V8h16v11z"/>
              </svg>
              Pacotes
            </router-link>
          </li>
          <li :class="{ active: $route.path === '/configuracoes' }">
            <router-link to="/configuracoes">
              <!-- Ícone de engrenagens (SVG inline) -->
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.14 12.96c.04-.33.07-.67.07-1.01s-.03-.68-.07-1.01l1.74-1.37c.1-.07.1-.21.04-.34l-1.9-3.29c-.06-.11-.19-.15-.3-.1L16.03 7.9c-.25-.17-.5-.33-.78-.47l-.24-2.03c-.02-.12-.12-.22-.24-.22H9.1c-.12 0-.22.1-.24.22l-.24 2.03c-.28.14-.53.3-.78.47l-1.74-1.37c-.1-.07-.24-.03-.3.1l-1.9 3.29c.06.11.19.15.3.1l2.03-2.03c.25.17.5.33.78.47l.24 2.03c.02.12.12.22.24.22h5.82c.12 0 .22-.1.24-.22l.24-2.03c.28-.14.53-.3.78-.47l1.74 1.37c.1.07.24.03.3-.1l1.9-3.29c.06-.11.02-.25-.04-.34l-1.74-1.37zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"/>
              </svg>
              Configurações
            </router-link>
          </li>
        </ul>
      </nav>

      <div class="sidebar-bottom">
        <!-- Link de Sair -->
        <a href="#" @click.prevent="handleLogout" class="logout-link">
          <!-- Ícone de saída (SVG inline) -->
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 3h-2v10h2V3zm4.55 1.55l-1.41 1.41A7.96 7.96 0 0120 12c0 4.41-3.59 8-8 8s-8-3.59-8-8c0-1.85.63-3.55 1.69-4.9l-1.42-1.42C3.21 6.55 2 9.17 2 12c0 5.52 4.48 10 10 10s10-4.48 10-10c0-2.83-1.18-5.45-3.45-7.38z"/>
          </svg>
          Sair
        </a>
        <!-- Botão do usuário logado no bottom do menu -->
        <div class="profile-link">
          <div class="user-avatar-small">
            <!-- Ícone de usuário (SVG inline) -->
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.93 0 3.5 1.57 3.5 3.5S13.93 12 12 12s-3.5-1.57-3.5-3.5S10.07 5 12 5zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08s5.97 1.09 6 3.08c-1.29 1.94-3.5 3.22-6 3.22z"/>
            </svg>
          </div>
          Meu Perfil
        </div>
      </div>
    </aside>

    <!-- Conteúdo Principal com Main Header -->
    <main class="main-content-wrapper">
      <header class="main-header">
        <!-- Informações do usuário logado na parte superior direita -->
        <div class="header-right">
          <a href="#" class="notification-icon">
            <!-- Ícone de sino (SVG inline) -->
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6V9c0-3.25-2.25-5.97-5.5-6.62V2.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.88C8.25 3.03 6 5.75 6 9v7l-2 2v1h16v-1l-2-2z"/>
            </svg>
          </a>
          <div class="user-profile-header">
            <span class="user-name-header">Administrador</span>
            <span class="user-email-header">admin@painel.tvs</span>
          </div>
          <a href="#" class="user-avatar-header">
            <!-- Ícone de usuário (SVG inline) -->
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.93 0 3.5 1.57 3.5 3.5S13.93 12 12 12s-3.5-1.57-3.5-3.5S10.07 5 12 5zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08s5.97 1.09 6 3.08c-1.29 1.94-3.5 3.22-6 3.22z"/>
            </svg>
          </a>
        </div>
      </header>

      <!-- AQUI É ONDE O CONTEÚDO DA PÁGINA ESPECÍFICA SERÁ RENDERIZADO -->
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const handleLogout = () => {
  localStorage.removeItem('user_token');
  localStorage.removeItem('user_name');
  router.push('/login');
};
</script>

<style scoped>
/* Importação da fonte Inter do Google Fonts (se não estiver no App.vue ou global) */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

/* Reset Básico de CSS */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', sans-serif;
  background-color: #f0f2f5; /* Cor de fundo suave */
  color: #333;
  line-height: 1.6;
}

a {
  text-decoration: none;
  color: inherit;
}

ul {
  list-style: none;
}

/* Layout Principal do Aplicativo */
.app-layout-container {
  display: flex;
  min-height: 100vh; /* Ocupa a altura total da viewport */
  background-color: #f0f2f5; /* Garante que o fundo seja o correto para o componente */
}

/* Menu Lateral (Sidebar) */
.sidebar {
  width: 250px;
  background-color: #fff;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column; /* Para organizar os elementos verticalmente */
  padding: 20px 0;
  flex-shrink: 0; /* Impede que a sidebar encolha */
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 0 20px 20px 20px;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}

.sidebar-header svg {
  font-size: 32px;
  width: 32px;
  height: 32px;
  color: #007bff; /* Cor para o ícone */
}

.sidebar-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.sidebar-header p {
  font-size: 13px;
  color: #777;
  margin-top: 2px;
}

.sidebar-nav {
  flex-grow: 1; /* Ocupa o espaço restante para empurrar o rodapé para baixo */
}

.sidebar-nav ul li a {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  gap: 10px;
  color: #555;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;
  border-radius: 0 25px 25px 0; /* Borda arredondada no lado direito */
  margin-right: 15px; /* Espaçamento para a borda arredondada */
}

.sidebar-nav ul li a svg {
  width: 18px; /* Garante que os ícones tenham a mesma largura */
  height: 18px;
  text-align: center;
}

.sidebar-nav ul li a:hover {
  background-color: #e6f2ff;
  color: #007bff;
}

.sidebar-nav ul li.active a {
  background-color: #e6f2ff;
  color: #007bff;
  font-weight: 600;
  position: relative;
}

.sidebar-nav ul li.active a::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 5px;
  height: 80%;
  background-color: #007bff; /* Linha azul na lateral do item ativo */
  border-radius: 0 3px 3px 0;
}

/* Parte inferior do Menu Lateral */
.sidebar-bottom {
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sidebar-bottom .logout-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  color: #555;
  font-weight: 500;
  transition: color 0.2s;
}

.sidebar-bottom .logout-link svg {
  width: 18px;
  height: 18px;
}

.sidebar-bottom .logout-link:hover {
  color: #dc3545; /* Cor de destaque para Sair */
}

.sidebar-bottom .profile-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  color: #555;
  font-weight: 500;
  transition: color 0.2s;
}

.sidebar-bottom .profile-link .user-avatar-small svg {
  width: 24px;
  height: 24px;
  color: #666;
}

.sidebar-bottom .profile-link:hover {
  color: #007bff;
}


/* Wrapper do Conteúdo Principal (para aplicar background e padding comuns) */
.main-content-wrapper {
  flex-grow: 1; /* Ocupa todo o espaço restante horizontalmente */
  display: flex;
  flex-direction: column; /* Para empilhar o header e o conteúdo da rota */
  background-color: #f0f2f5;
}

/* Cabeçalho do Conteúdo Principal */
.main-header {
  background-color: #fff;
  padding: 15px 25px;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: flex-end; /* Alinha os itens à direita */
  align-items: center;
  margin: 20px 20px 0 20px; /* Margem externa, separando do conteúdo */
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notification-icon {
  font-size: 20px;
  color: #666;
  position: relative;
  cursor: pointer;
}

.notification-icon svg {
  width: 20px;
  height: 20px;
}

.user-profile-header {
  display: flex;
  flex-direction: column;
  text-align: right;
}

.user-name-header {
  font-weight: 600;
  font-size: 15px;
  color: #333;
}

.user-email-header {
  font-size: 12px;
  color: #777;
}

.user-avatar-header svg {
  width: 32px;
  height: 32px;
  color: #666;
}

/* Responsividade Básica para telas menores */
@media (max-width: 768px) {
  .app-layout-container {
    flex-direction: column; /* Empilha sidebar e main content */
  }

  .sidebar {
    width: 100%;
    height: auto; /* Altura automática para a sidebar */
    padding: 15px 0;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
    border-bottom: 1px solid #eee;
    margin-bottom: 0; /* Remove margem inferior da sidebar */
  }

  .sidebar-header {
    padding: 0 15px 15px 15px;
    margin-bottom: 15px;
    border-bottom: none; /* Remove a borda inferior */
    justify-content: center; /* Centraliza o logo */
  }

  .sidebar-nav ul {
    display: flex; /* Transforma em linha para telas menores */
    justify-content: space-around;
    padding: 0 10px;
  }

  .sidebar-nav ul li a {
    padding: 8px 10px;
    margin-right: 0;
    border-radius: 5px;
    flex-direction: column; /* Empilha ícone e texto */
    font-size: 12px;
    gap: 5px;
  }

  .sidebar-nav ul li a svg {
    width: 20px;
    height: 20px;
  }

  .sidebar-nav ul li.active a::before {
    height: 5px; /* Linha inferior para mobile */
    width: 80%;
    left: 50%;
    transform: translateX(-50%);
    bottom: 0;
    top: auto;
    border-radius: 3px 3px 0 0;
  }

  .sidebar-bottom {
    border-top: none;
    padding: 10px 15px;
    flex-direction: row;
    justify-content: space-around;
    gap: 10px;
  }

  .sidebar-bottom .logout-link,
  .sidebar-bottom .profile-link {
    flex-direction: column;
    font-size: 12px;
    gap: 5px;
  }

  .sidebar-bottom .logout-link svg,
  .sidebar-bottom .profile-link .user-avatar-small svg {
    width: 20px;
    height: 20px;
  }

  .main-content-wrapper {
    padding: 15px; /* Ajusta o padding para telas menores */
  }

  .main-header {
    padding: 10px 15px;
    margin: 15px 0 20px 0; /* Ajusta margens para telas menores */
    justify-content: center; /* Centraliza o cabeçalho */
    gap: 10px; /* Reduz o espaçamento */
  }

  .user-profile-header {
    display: none; /* Esconde nome/email em telas pequenas */
  }

  .header-right {
    gap: 15px;
  }
}
</style>
