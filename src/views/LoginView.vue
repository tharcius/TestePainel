<template>
  <div class="login-container">
    <header class="logo-section">
      <div class="icon">
        <!-- Ícone do monitor (SVG inline) -->
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 3H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h6v2H8v2h8v-2h-2v-2h6c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 13H4V5h16v11z"/>
        </svg>
      </div>
      <h1>MultiTelas</h1>
      <p>Sistema de Gestão de Telas</p>
    </header>

    <main class="login-card">
      <h2>Entrar</h2>
      <p class="description">Digite suas credenciais para acessar o sistema</p>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="email">E-mail</label>
          <input
            type="email"
            id="email"
            v-model="email"
            placeholder="seu@email.com"
            required
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label for="password">Senha</label>
          <div class="password-wrapper">
            <input
              :type="passwordFieldType"
              id="password"
              v-model="password"
              placeholder="********"
              required
              autocomplete="current-password"
            />
            <span class="password-toggle" @click="togglePasswordVisibility">
              <!-- Ícones de olho (SVG inline) -->
              <svg v-if="passwordFieldType === 'password'" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 4.5c-4.08 0-7.74 2.16-9.74 5.5.25.79.5 1.57.75 2.36C4.84 14.16 8.5 16.32 12 16.32c4.08 0 7.74-2.16 9.74-5.5-.25-.79-.5-1.57-.75-2.36C19.16 6.66 15.5 4.5 12 4.5zm0 10.32c-2.42 0-4.38-1.96-4.38-4.38S9.58 5.62 12 5.62s4.38 1.96 4.38 4.38-1.96 4.38-4.38 4.38zm0-7.38c-1.65 0-3 1.35-3 3s1.35 3 3 3 3-1.35 3-3-1.35-3-3-3z"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 6.5c2.42 0 4.38 1.96 4.38 4.38s-1.96 4.38-4.38 4.38-4.38-1.96-4.38-4.38S9.58 6.5 12 6.5zM12 4.5c-4.08 0-7.74 2.16-9.74 5.5.25.79.5 1.57.75 2.36C4.84 14.16 8.5 16.32 12 16.32c4.08 0 7.74-2.16 9.74-5.5-.25-.79-.5-1.57-.75-2.36C19.16 6.66 15.5 4.5 12 4.5zm0 10.32c-2.42 0-4.38-1.96-4.38-4.38S9.58 5.62 12 5.62s4.38 1.96 4.38 4.38-1.96 4.38-4.38 4.38zM2.81 2.81L2.1 3.52 4.98 6.4c-1.5 1.25-2.68 2.76-3.8 4.41C1.48 11.21 1.23 12 1.23 12s.25.79.74 1.59c1.12 1.65 2.3 3.16 3.8 4.41l2.88 2.88 1.06-1.06L6.5 17.5c-1.5-1.25-2.68-2.76-3.8-4.41-.25-.79-.5-1.57-.75-2.36.25-.79.5-1.57.75-2.36l-.01-.01L2.81 2.81zM12 4.5c-4.08 0-7.74 2.16-9.74 5.5C3.39 11.66 4.6 13.04 6 14.28L7.06 15.34 9.1 13.3c-1.05-1.1-1.7-2.4-1.7-3.8 0-2.42 1.96-4.38 4.38-4.38s4.38 1.96 4.38 4.38c0 .24-.02.48-.06.72L19.48 19.48l1.06-1.06L16.48 14.9C19.1 13.04 20.31 11.66 21.74 9.5c-2-3.34-5.66-5.5-9.74-5.5z"/>
              </svg>
            </span>
          </div>
        </div>

        <!-- NOVO CAMPO HIDDEN AQUI -->
        <input type="hidden" name="device_name" v-model="deviceName">

        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Entrando...' : 'Entrar' }}
        </button>
        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      </form>
    </main>

    <footer class="copyright">
      <p>&copy; 2025 MultiTelas. Todos os direitos reservados.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'; // IMPORTANTE: Adicione onMounted aqui
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const errorMessage = ref('');
const isLoading = ref(false);
const passwordFieldType = ref('password');

// NOVO: Ref para a URL do site
const deviceName = ref('');

const router = useRouter();

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

onMounted(() => {
  deviceName.value = window.location.origin;
});

const togglePasswordVisibility = () => {
  passwordFieldType.value = passwordFieldType.value === 'password' ? 'text' : 'password';
};

const handleLogin = async () => {
  errorMessage.value = '';
  isLoading.value = true;

  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value,
        device_name: deviceName.value,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('user_token', data.token);
      localStorage.setItem('user_name', data.user.name);
      // Para redirecionar para a URL do site que estava no campo hidden, você faria:
      // router.push(siteUrl.value);
      // Ou para uma rota específica após o login:
      router.push('/clients');
    } else {
      if (response.status === 401) {
        errorMessage.value = 'Credenciais inválidas. Verifique seu e-mail e senha.';
      } else if (data.message) {
        errorMessage.value = data.message;
      } else {
        errorMessage.value = 'Ocorreu um erro ao tentar fazer login. Tente novamente.';
      }
      console.error('Erro de login:', data);
    }
  } catch (error) {
    console.error('Erro de rede ou inesperado:', error);
    errorMessage.value = 'Não foi possível conectar ao servidor. Verifique sua conexão ou tente novamente.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';
  background-color: #f0f2f5;
}

.login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f2f5;
  padding: 20px;
  gap: 30px;
}

.logo-section {
  text-align: center;
  color: #333;
}

.logo-section .icon {
  margin-bottom: 10px;
  color: #333;
  display: inline-block; /* Para que o SVG seja tratado como bloco e possa ser dimensionado */
}

.logo-section .icon svg {
  width: 60px; /* Tamanho do ícone do monitor */
  height: 60px;
  vertical-align: middle;
}

.logo-section h1 {
  font-size: 2em; /* Tamanho do título "MultiTelas" */
  margin: 0 0 5px;
  font-weight: bold;
}

.logo-section p {
  font-size: 0.9em; /* Tamanho do subtítulo */
  color: #666;
}

/* Card de Login */
.login-card {
  background-color: #fff;
  padding: 30px;
  border-radius: 8px; /* Cantos arredondados */
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1); /* Sombra sutil */
  width: 100%;
  max-width: 400px; /* Largura máxima do card */
  box-sizing: border-box; /* Garante que padding não adicione largura extra */
}

.login-card h2 {
  text-align: center;
  margin-bottom: 10px;
  font-size: 1.8em; /* Tamanho do título "Entrar" */
  color: #333;
}

.login-card .description {
  text-align: center;
  color: #777;
  font-size: 0.9em;
  margin-bottom: 25px; /* Espaço após a descrição */
}

/* Grupos de formulário (label + input) */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block; /* Cada label em sua própria linha */
  margin-bottom: 5px;
  font-weight: bold;
  color: #555;
  font-size: 0.9em;
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd; /* Borda leve nos inputs */
  border-radius: 4px;
  font-size: 1em;
  box-sizing: border-box;
  outline: none; /* Remove outline padrão do navegador */
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-group input:focus {
  border-color: #007bff; /* Borda azul ao focar */
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25); /* Sombra sutil ao focar */
}

/* Wrapper para o campo de senha com ícone */
.password-wrapper {
  position: relative; /* Para posicionar o ícone de olho */
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%); /* Centraliza verticalmente */
  cursor: pointer;
  color: #999;
}

.password-toggle svg {
  width: 20px; /* Tamanho do ícone de olho */
  height: 20px;
  vertical-align: middle;
}

/* Botão de Entrar */
button[type="submit"] {
  width: 100%;
  padding: 12px;
  background-color: #333; /* Cor do botão semelhante à imagem */
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1.1em;
  cursor: pointer;
  transition: background-color 0.3s ease; /* Transição suave ao passar o mouse */
  margin-top: 20px; /* Espaço acima do botão */
  font-weight: 600;
}

button[type="submit"]:hover {
  background-color: #555; /* Escurece um pouco ao passar o mouse */
}

button[type="submit"]:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.error-message {
  color: #dc3545; /* Vermelho para mensagens de erro */
  margin-top: 15px;
  font-size: 0.9em;
  font-weight: 500;
  text-align: center;
}

/* Seção de Copyright */
.copyright {
  margin-top: 30px;
  font-size: 0.8em;
  color: #888;
  text-align: center;
}

/* Media Queries para responsividade */
@media (max-width: 480px) {
  .login-container {
    padding: 0 15px; /* Reduz o padding lateral em telas muito pequenas */
  }

  .login-card {
    padding: 20px;
  }

  .logo-section h1 {
    font-size: 1.8em;
  }

  .logo-section .icon svg {
    width: 50px;
    height: 50px;
  }

  button[type="submit"] {
    font-size: 1em;
    padding: 10px;
  }
}
</style>
