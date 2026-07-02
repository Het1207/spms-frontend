import { mockTasks, getTasksByProject, getTasksByStudent } from '../data/mockData';
import { apiGet, apiPost, apiPut, apiDelete } from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
let tasksStore = [...mockTasks];

export const taskService = {
  getAll: async () => {
    if (USE_MOCK) return [...tasksStore.filter(t => !t.isDeleted)];
    return apiGet('/tasks');
  },
  getById: async (id) => {
    if (USE_MOCK) return tasksStore.find(t => t.taskId === id && !t.isDeleted) ?? null;
    return apiGet(`/tasks/${id}`);
  },
  getByProject: async (projectId) => {
    if (USE_MOCK) return getTasksByProject(projectId);
    return apiGet(`/tasks?projectId=${projectId}`);
  },
  getByStudent: async (studentId) => {
    if (USE_MOCK) return getTasksByStudent(studentId);
    return apiGet(`/tasks?studentId=${studentId}`);
  },
  create: async (data) => {
    if (USE_MOCK) {
      const newTask = { ...data, taskId: Date.now(), isDeleted: false, earnedScore: null, completedDate: null, progressPercentage: 0 };
      tasksStore.push(newTask);
      return newTask;
    }
    return apiPost('/tasks', data);
  },
  update: async (id, data) => {
    if (USE_MOCK) {
      tasksStore = tasksStore.map(t => t.taskId === id ? { ...t, ...data } : t);
      return tasksStore.find(t => t.taskId === id);
    }
    return apiPut(`/tasks/${id}`, data);
  },
  updateStatus: async (id, statusId) => {
    if (USE_MOCK) {
      tasksStore = tasksStore.map(t => t.taskId === id ? { ...t, taskStatus: statusId } : t);
      return tasksStore.find(t => t.taskId === id);
    }
    return apiPut(`/tasks/${id}/status`, { statusId });
  },
  updateScore: async (id, data) => {
    if (USE_MOCK) {
      tasksStore = tasksStore.map(t => t.taskId === id ? { ...t, ...data } : t);
      return tasksStore.find(t => t.taskId === id);
    }
    return apiPut(`/tasks/${id}/score`, data);
  },
  delete: async (id) => {
    if (USE_MOCK) {
      tasksStore = tasksStore.map(t => t.taskId === id ? { ...t, isDeleted: true } : t);
      return { success: true };
    }
    return apiDelete(`/tasks/${id}`);
  },
};
