import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;

// API endpoints
export const authAPI = {
    register: (data: any) => api.post('/auth/register', data),
    login: (data: any) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
};

export const salonAPI = {
    getSalon: () => api.get('/salon'),
    updateSalon: (data: any) => api.put('/salon', data),
    updateWorkingHours: (data: any) => api.put('/salon/working-hours', data),
};

export const serviceAPI = {
    getServices: () => api.get('/services'),
    createService: (data: any) => api.post('/services', data),
    updateService: (id: string, data: any) => api.put(`/services/${id}`, data),
    deleteService: (id: string) => api.delete(`/services/${id}`),
};

export const appointmentAPI = {
    getAvailableSlots: (serviceId: string, date: string) =>
        api.get('/appointments/available-slots', { params: { serviceId, date } }),
    createAppointment: (data: any) => api.post('/appointments', data),
    createManualAppointment: (data: any) => api.post('/appointments/manual', data),
    getMyAppointments: () => api.get('/appointments/my'),
    getAllAppointments: (params?: any) => api.get('/appointments/all', { params }),
    cancelAppointment: (id: string) => api.patch(`/appointments/${id}/cancel`),
    updateAppointmentStatus: (id: string, data: any) =>
        api.patch(`/appointments/${id}/status`, data),
    getDashboardStats: () => api.get('/appointments/stats'),
    getPaymentHistory: () => api.get('/appointments/payments'), // Backend still supports this
};

export const paymentAPI = {
    createPayment: (data: any) => api.post('/payments', data),
    getHistory: (params?: any) => api.get('/payments/history', { params }),
};

export const blockedSlotAPI = {
    getBlockedSlots: (params?: any) => api.get('/blocked-slots', { params }),
    createBlockedSlot: (data: any) => api.post('/blocked-slots', data),
    deleteBlockedSlot: (id: string) => api.delete(`/blocked-slots/${id}`),
};
