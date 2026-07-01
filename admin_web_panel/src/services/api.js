import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('campuscare_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
};

export const dashboardApi = {
  async getUsers() {
    const { data } = await api.get('/users');
    return data.users ?? [];
  },
  async getDepartments() {
    const { data } = await api.get('/departments');
    return data.departments ?? [];
  },
  async getComplaints() {
    const { data } = await api.get('/complaints');
    return data.complaints ?? [];
  },
  async getComplaintById(id) {
    const { data } = await api.get(`/complaints/${id}`);
    return data.complaint;
  },
  async getFeedback() {
    const { data } = await api.get('/feedback');
    return data.feedback ?? [];
  },
  async getOverview() {
    const { data } = await api.get('/analytics/overview');
    return data.analytics;
  },
  async getDepartmentAnalytics() {
    const { data } = await api.get('/analytics/departments');
    return data.analytics ?? [];
  },
  async getMonthlyAnalytics() {
    const { data } = await api.get('/analytics/monthly');
    return data.analytics ?? [];
  },
  async updateComplaintStatus(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/status`, payload);
    return data.complaint;
  },
  async requestResolve(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/request-resolve`, payload);
    return data.complaint;
  },
  async approveResolve(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/approve-resolve`, payload);
    return data.complaint;
  },
  async rejectResolve(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/reject-resolve`, payload);
    return data.complaint;
  },
  async reassignComplaint(id, payload) {
    const { data } = await api.patch(`/complaints/${id}/reassign`, payload);
    return data.complaint;
  },
};
