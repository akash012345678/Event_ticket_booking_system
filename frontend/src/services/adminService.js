import api from './api';

export const fetchAdminUsers = async (params = {}) => {
  const { data } = await api.get('/admin/users', { params });
  return data;
};

export const fetchAdminUserById = async (id) => {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
};

export const updateAdminUserStatus = async (id, isActive) => {
  const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
  return data;
};

export const fetchAdminEvents = async (params = {}) => {
  const { data } = await api.get('/admin/events', { params });
  return data;
};

export const fetchAdminBookings = async (params = {}) => {
  const { data } = await api.get('/admin/bookings', { params });
  return data;
};
