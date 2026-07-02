import { mockProjects, getProjectsByFaculty, getProjectsByStudent } from '../data/mockData';
import { apiGet, apiPost, apiPut, apiDelete } from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
let projectsStore = [...mockProjects];

export const projectService = {
  getAll: async () => {
    if (USE_MOCK) return [...projectsStore.filter(p => !p.isDeleted)];
    return apiGet('/projects');
  },
  getById: async (id) => {
    if (USE_MOCK) return projectsStore.find(p => p.projectId === id && !p.isDeleted) ?? null;
    return apiGet(`/projects/${id}`);
  },
  getByFaculty: async (facultyId) => {
    if (USE_MOCK) return getProjectsByFaculty(facultyId);
    return apiGet(`/projects?facultyId=${facultyId}`);
  },
  getByStudent: async (studentId) => {
    if (USE_MOCK) return getProjectsByStudent(studentId);
    return apiGet(`/projects?studentId=${studentId}`);
  },
  create: async (data) => {
    if (USE_MOCK) {
      const newProject = { ...data, projectId: Date.now(), isDeleted: false, totalTasks: 0, completedTasks: 0, progressPercentage: 0, assignedDate: new Date().toISOString() };
      projectsStore.push(newProject);
      return newProject;
    }
    return apiPost('/projects', data);
  },
  update: async (id, data) => {
    if (USE_MOCK) {
      projectsStore = projectsStore.map(p => p.projectId === id ? { ...p, ...data } : p);
      return projectsStore.find(p => p.projectId === id);
    }
    return apiPut(`/projects/${id}`, data);
  },
  delete: async (id) => {
    if (USE_MOCK) {
      projectsStore = projectsStore.map(p => p.projectId === id ? { ...p, isDeleted: true } : p);
      return { success: true };
    }
    return apiDelete(`/projects/${id}`);
  },
};
