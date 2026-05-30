import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const featureAPI = {
  checkFeature: (data) => apiClient.post('/features/check', data),
  getOrganizations: () => apiClient.get('/super-admin/organizations'),
};

export default apiClient;
