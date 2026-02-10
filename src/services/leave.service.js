import api from './api';

export const getLeaveCalendar = async (month, year) => {
    const response = await api.get(`/leave/calendar?month=${month}&year=${year}`);
    return response.data;
};

export const applyLeave = async (leaveData) => {
    const response = await api.post('/leave/apply', leaveData);
    return response.data;
};

export const getAllLeaves = async (params) => {
    const response = await api.get('/leave/all', { params });
    return response.data;
};

export const updateHoliday = async (id, data) => {
    const response = await api.put(`/holidays/${id}`, data);
    return response.data;
};

export const getHolidays = async () => {
    const response = await api.get('/holidays');
    return response.data;
};

export const getPolicies = async () => {
    const response = await api.get('/leave/policies');
    return response.data;
};

export const createPolicy = async (data) => {
    const response = await api.post('/leave/policies', data);
    return response.data;
};

export const updatePolicy = async (id, data) => {
    const response = await api.put(`/leave/policies/${id}`, data);
    return response.data;
};

export const deletePolicy = async (id) => {
    const response = await api.delete(`/leave/policies/${id}`);
    return response.data;
};

export const syncPublicHolidays = async (year) => {
    const response = await api.post('/holidays/sync', { year });
    return response.data;
};
