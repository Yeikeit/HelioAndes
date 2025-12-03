import axios from 'axios';

const API_BASE_URL = 'http://localhost:3002/api/v1';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: false,
});

api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
            return Promise.reject(error);
        }
        
        
        return Promise.reject(error);
    }
);

export const serviciosAPI = {
    getAll: async (config = {}) => {
        try {
            const response = await api.get('/servicios', config);
            return response.data;
        } catch (error) {
            if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
                throw error;
            }
            throw error;
        }
    },

    getById: async (id, config = {}) => {
        try {
            const response = await api.get(`/servicios/${id}`, config);
            return response.data;
        } catch (error) {
            if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
                throw error;
            }
            throw error;
        }
    }
};

export const planesAPI = {
    getAll: async (config = {}) => {
        try {
            const response = await api.get('/planes', config);
            return response.data;
        } catch (error) {
            if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
                throw error;
            }
            throw error;
        }
    },

    getById: async (id, config = {}) => {
        try {
            const response = await api.get(`/planes/${id}`, config);
            return response.data;
        } catch (error) {
            if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
                throw error;
            }
            throw error;
        }
    }
};

export default api;