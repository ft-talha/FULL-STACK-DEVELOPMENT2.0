
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'https://verdant-backend-fd2a9.containers.snapdeploy.app',
    headers: {
        'Content-Type': 'application/json'
    }
});

export default api;
