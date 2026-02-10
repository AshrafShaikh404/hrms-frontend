import axios from 'axios';
import config from '../config/env';

const api = axios.create({
    baseURL: config.API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle Auth Errors
api.interceptors.response.use(
    (response) => response.data, // Return data directly for cleaner calls
    (error) => {
        const { response } = error;
        if (response && response.status === 401) {
            // Logout user on 401 (e.g. if DB reseeded and token is stale)
            localStorage.removeItem('token');
            localStorage.removeItem('user'); // Also remove user object if it exists
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
