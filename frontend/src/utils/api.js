import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      (status ? `Permintaan gagal (${status})` : 'Gagal terhubung ke server');
    const wrapped = new Error(message);
    wrapped.status = status;
    return Promise.reject(wrapped);
  }
);

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers, params } = options;
  const response = await apiClient.request({
    url: path,
    method,
    data: body,
    headers,
    params,
  });
  return response.status === 204 ? null : response.data;
}
