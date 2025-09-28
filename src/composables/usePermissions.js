// src/composables/usePermissions.js
import { useUserStore } from '@/stores/user';
import { storeToRefs } from 'pinia';

export function usePermissions() {
  const userStore = useUserStore();
  const { permissions, roles, isAuthenticated } = storeToRefs(userStore);

  // Função para verificar uma única permissão
  const can = (permissionName) => {
    if (!isAuthenticated.value) {
      return false;
    }
    return permissions.value.includes(permissionName);
  };

  // Função para verificar múltiplos permissions (se tiver QUALQUER UMA delas)
  const canAny = (permissionNames) => {
    if (!isAuthenticated.value) {
      return false;
    }
    return permissionNames.some(p => permissions.value.includes(p));
  };

  // Função para verificar se o usuário possui um role específico
  const is = (roleName) => {
    if (!isAuthenticated.value) {
      return false;
    }
    return roles.value.includes(roleName);
  };

  // Função para verificar se o usuário possui qualquer um dos roles especificados
  const isAny = (roleNames) => {
    if (!isAuthenticated.value) {
      return false;
    }
    return roleNames.some(r => roles.value.includes(r));
  };

  return {
    can,
    canAny,
    is,
    isAny,
    isAuthenticated,
  };
}
