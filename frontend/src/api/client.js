import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
    baseURL: API_BASE,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Tasks API
export const tasksApi = {
    getAll: (filters = {}) => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.append(key, value);
        });
        return api.get(`/tasks?${params.toString()}`);
    },
    getById: (id) => api.get(`/tasks/${id}`),
    create: (task) => api.post('/tasks', task),
    update: (id, task) => api.put(`/tasks/${id}`, task),
    updateStatus: (id, status, position) =>
        api.patch(`/tasks/${id}/status`, { status, position }),
    delete: (id) => api.delete(`/tasks/${id}`)
};

// Team API
export const teamApi = {
    getAll: () => api.get('/team'),
    create: (member) => api.post('/team', member),
    update: (id, member) => api.put(`/team/${id}`, member),
    delete: (id) => api.delete(`/team/${id}`)
};

// Attachments API
export const attachmentsApi = {
    upload: (taskId, files) => {
        const formData = new FormData();
        files.forEach(file => formData.append('files', file));
        return api.post(`/attachments/task/${taskId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getForTask: (taskId) => api.get(`/attachments/task/${taskId}`),
    delete: (id) => api.delete(`/attachments/${id}`),
    getDownloadUrl: (id) => `${API_BASE}/attachments/${id}/download`
};

// Export API
export const exportApi = {
    downloadExcel: (filters = {}) => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.append(key, value);
        });
        window.open(`${API_BASE}/export/excel?${params.toString()}`, '_blank');
    }
};

// Share API
export const shareApi = {
    getLink: (filters = {}) => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.append(key, value);
        });
        return api.get(`/share/link?${params.toString()}`);
    }
};

export default api;
