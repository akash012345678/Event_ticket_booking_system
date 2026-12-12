import api from './api';

export const createBooking = async ({ eventId, quantity }) => {
  const { data } = await api.post('/bookings', { eventId, quantity });
  return data;
};

export const fetchMyBookings = async () => {
  const { data } = await api.get('/bookings/my');
  return data;
};

export const fetchMyBookingSummary = async () => {
  const { data } = await api.get('/bookings/summary');
  return data;
};

export const fetchBookingById = async (id) => {
  const { data } = await api.get(`/bookings/${id}`);
  return data;
};

export const cancelBooking = async (id) => {
  const { data } = await api.post(`/bookings/${id}/cancel`);
  return data;
};
