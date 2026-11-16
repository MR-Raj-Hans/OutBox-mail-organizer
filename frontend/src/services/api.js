import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('outbox_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('outbox_token')) {
    window.dispatchEvent(new Event('outbox:expired'));
  }
  return Promise.reject(error);
});

export function apiError(error) {
  const backendMessage = error.response?.data?.error?.message;
  if (backendMessage) return backendMessage;
  if (error.response?.status === 500) {
    return 'The local API is unavailable. Check the VS Code terminal, use Node 22.12+, and start MongoDB and Redis before starting the API.';
  }
  if (!error.response) return 'The API could not be reached. Start the API and check that it is listening on port 4000.';
  return error.message ?? 'Something went wrong';
}
