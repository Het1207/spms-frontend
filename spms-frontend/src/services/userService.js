import { mockUsers, mockRoles } from '../data/mockData';
import { apiGet, apiPost, apiPut, apiDelete } from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
let usersStore = [...mockUsers];

export const userService = {
  getAll: async () => {
    if (USE_MOCK) return [...usersStore.filter(u => !u.isDeleted)];
    return apiGet('/users');
  },
  getById: async (id) => {
    if (USE_MOCK) return usersStore.find(u => u.userId === id) ?? null;
    return apiGet(`/users/${id}`);
  },
  create: async (data) => {
    if (USE_MOCK) {
      const newUser = { ...data, userId: Date.now(), isDeleted: false, profilePicturePath: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.fullName)}&background=6366f1&color=fff&size=128` };
      usersStore.push(newUser);
      return newUser;
    }
    return apiPost('/users', data);
  },
  update: async (id, data) => {
    if (USE_MOCK) {
      usersStore = usersStore.map(u => u.userId === id ? { ...u, ...data } : u);
      return usersStore.find(u => u.userId === id);
    }
    return apiPut(`/users/${id}`, data);
  },
  delete: async (id) => {
    if (USE_MOCK) {
      usersStore = usersStore.map(u => u.userId === id ? { ...u, isDeleted: true } : u);
      return { success: true };
    }
    return apiDelete(`/users/${id}`);
  },
  toggleStatus: async (id) => {
    if (USE_MOCK) {
      usersStore = usersStore.map(u => u.userId === id ? { ...u, isActive: !u.isActive } : u);
      return usersStore.find(u => u.userId === id);
    }
    return apiPut(`/users/${id}/toggle-status`);
  },
};
