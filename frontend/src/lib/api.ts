import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    Accept: 'application/json',
  },
});

const WRITE_METHODS = new Set(['post', 'put', 'patch', 'delete']);

const isAllowedWriteUrl = (url: string): boolean => {
  const path = url.replace(/^\/api/, '');
  return (
    path.startsWith('/login') ||
    path.startsWith('/demo-login') ||
    path.startsWith('/register') ||
    path.startsWith('/logout')
  );
};

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';

  if (WRITE_METHODS.has(method) && !isAllowedWriteUrl(url)) {
    window.dispatchEvent(new CustomEvent('demo-restricted', { detail: { method, url } }));
    const err: any = new Error('This is testing software. CRUD operations are restricted.');
    err.isDemoRestricted = true;
    err.response = {
      status: 403,
      data: { message: 'This is testing software. CRUD operations are restricted. Please buy the software to unlock full access.' },
    };
    return Promise.reject(err);
  }

  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('auth_token');
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/admin/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = window.location.pathname.startsWith('/admin') ? '/admin/login' : '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;
