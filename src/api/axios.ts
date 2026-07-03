import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
    headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach JWT unless it's an auth endpoint
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    // Skip token for login/register to avoid JWT filter errors
    const isAuthEndpoint = config.url?.includes('/auth/');
    if (token && !isAuthEndpoint) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor: handle 401 globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            // Only redirect if not already on the login page to prevent a redirect loop
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;