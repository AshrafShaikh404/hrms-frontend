import api from './api';

const performanceService = {
    // Cycles
    getAllCycles: async () => {
        const response = await api.get('/performance/cycles');
        return response.data;
    },
    createCycle: async (data) => {
        const response = await api.post('/performance/cycles', data);
        return response.data;
    },
    updateCycleStatus: async (id, status) => {
        const response = await api.patch(`/performance/cycles/${id}/status`, { status });
        return response.data;
    },
    deleteCycle: async (id) => {
        const response = await api.delete(`/performance/cycles/${id}`);
        return response.data;
    },

    // Goals
    getGoals: async (cycleId) => { // Current user's goals
        const response = await api.get(`/performance/goals`, { params: { cycleId } });
        return response.data;
    },
    getDeptGoals: async (cycleId) => { // Admin view of templates
        const response = await api.get(`/performance/goals/cycle/${cycleId}`);
        return response.data;
    },
    createGoal: async (data) => {
        const response = await api.post('/performance/goals', data);
        return response.data;
    },
    updateGoal: async (id, data) => {
        const response = await api.put(`/performance/goals/${id}`, data);
        return response.data;
    },
    deleteGoal: async (id) => {
        const response = await api.delete(`/performance/goals/${id}`);
        return response.data;
    },

    // Reviews
    getReview: async (cycleId, employeeId) => {
        const response = await api.get('/performance/reviews', { params: { cycleId, employeeId } });
        return response.data;
    },
    submitSelfReview: async (data) => {
        const response = await api.post('/performance/reviews/self', data);
        return response.data;
    },
    submitManagerReview: async (data) => {
        const response = await api.post('/performance/reviews/manager', data);
        return response.data;
    },
    finalizeReview: async (data) => {
        const response = await api.post('/performance/reviews/finalize', data);
        return response.data;
    },
    getDashboardStats: async () => {
        const response = await api.get('/performance/dashboard/stats');
        return response.data;
    },
    getReviewMonitor: async () => {
        const response = await api.get('/performance/reviews/monitor');
        return response.data;
    }
};

export default performanceService;
