import api from './api';

export const fetchOrganizerOverview = async (params = {}) => {
  const { data } = await api.get('/analytics/organizer/overview', { params });
  return data;
};

export const fetchOrganizerRevenue = async (params = {}) => {
  const { data } = await api.get('/analytics/organizer/revenue', { params });
  return data;
};

export const fetchOrganizerBookings = async (params = {}) => {
  const { data } = await api.get('/analytics/organizer/bookings', { params });
  return data;
};

export const fetchOrganizerEvents = async (params = {}) => {
  const { data } = await api.get('/analytics/organizer/events', { params });
  return data;
};

export const fetchAdminOverview = async (params = {}) => {
  const { data } = await api.get('/analytics/admin/overview', { params });
  return data;
};
