<!-- src/views/UnauthorizedView.vue -->
<template>
  <div class="unauthorized-container">
    <i class="pi pi-lock unauthorized-icon"></i>
    <h2>Acesso Negado</h2>
    <p>Você não tem permissão para acessar esta página.</p>
    <router-link to="/dashboard" class="go-home-button">Voltar para o Dashboard</router-link>
  </div>
</template>

<style scoped>
.unauthorized-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 80px); /* Ajuste conforme a altura do seu header/footer */
  text-align: center;
  padding: 20px;
  background-color: #f8f9fa;
  color: #343a40;
}

.unauthorized-icon {
  font-size: 5rem;
  color: #dc3545; /* Cor de erro/perigo */
  margin-bottom: 20px;
}

h2 {
  font-size: 2.5rem;
  color: #dc3545;
  margin-bottom: 10px;
}

p {
  font-size: 1.2rem;
  margin-bottom: 30px;
}

.go-home-button {
  background-color: #007bff;
  color: #fff;
  padding: 12px 25px;
  border-radius: 5px;
  text-decoration: none;
  font-size: 1rem;
  transition: background-color 0.3s ease;
}

.go-home-button:hover {
  background-color: #0056b3;
}
</style>
