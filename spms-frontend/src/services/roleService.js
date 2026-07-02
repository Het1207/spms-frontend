import { mockRoles } from '../data/mockData';
import { apiGet, apiPost, apiPut, apiDelete } from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
let rolesStore = [...mockRoles];

export const roleService = {
  getAll: async () => {
    if (USE_MOCK) return [...rolesStore];
    return apiGet('/roles');
  },
  getById: async (id) => {
    if (USE_MOCK) return rolesStore.find(r => r.roleId === id) ?? null;
    return apiGet(`/roles/${id}`);
  },
  create: async (data) => {
    if (USE_MOCK) {
      const newRole = { ...data, roleId: Date.now() };
      rolesStore.push(newRole);
      return newRole;
    }
    return apiPost('/roles', data);
  },
  update: async (id, data) => {
    if (USE_MOCK) {
      rolesStore = rolesStore.map(r => r.roleId === id ? { ...r, ...data } : r);
      return rolesStore.find(r => r.roleId === id);
    }
    return apiPut(`/roles/${id}`, data);
  },
  delete: async (id) => {
    if (USE_MOCK) {
      rolesStore = rolesStore.filter(r => r.roleId !== id);
      return { success: true };
    }
    return apiDelete(`/roles/${id}`);
  },
};
