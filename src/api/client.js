import axios from 'axios';

const BASE_URL = 'https://task-api-production-4224.up.railway.app/api/v1';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('access_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  async err => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry) {
      orig._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refresh_token: refresh });
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        orig.headers.Authorization = `Bearer ${data.access_token}`;
        return api(orig);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const register  = d => api.post('/auth/register', d);
export const login     = d => api.post('/auth/login',
  new URLSearchParams({ username: d.email, password: d.password }),
  { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
);
export const logout    = d => api.post('/auth/logout', d);
export const getMe     = () => api.get('/users/me');
export const updateMe  = d  => api.put('/users/me', d);
export const listUsers = () => api.get('/users/');
export const getTasks      = p      => api.get('/tasks/', { params: p });
export const createTask    = d      => api.post('/tasks/', d);
export const updateTask    = (id,d) => api.put(`/tasks/${id}`, d);
export const deleteTask    = id     => api.delete(`/tasks/${id}`);
export const adminGetTasks = p      => api.get('/tasks/admin/all', { params: p });

export default api;
