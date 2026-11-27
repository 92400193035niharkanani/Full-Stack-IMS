import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
  timeout: 10000,
});

export function extractErrorMessage(err, fallback = 'Request failed. Please try again.') {
  return err?.response?.data?.error || err?.message || fallback;
}

export async function fetchHealth() {
  const res = await api.get('/health');
  return res.data;
}

export async function analyzeSentiment(text) {
  const res = await api.post('/sentiment', { text });
  return res.data;
}

export async function classifyImageFile(file) {
  const formData = new FormData();
  formData.append('image', file);
  const res = await api.post('/classify', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function fetchStats() {
  const res = await api.get('/stats');
  return res.data;
}

export async function fetchPredictions(type = '') {
  const params = type ? { type } : undefined;
  const res = await api.get('/predictions', { params });
  return res.data;
}

export async function createPrediction(payload) {
  const res = await api.post('/predictions', payload);
  return res.data;
}

export async function updatePrediction(id, payload) {
  const res = await api.put(`/predictions/${id}`, payload);
  return res.data;
}

export async function deletePrediction(id) {
  const res = await api.delete(`/predictions/${id}`);
  return res.data;
}

export default api;
