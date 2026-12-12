export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

export const formatNumber = (value) =>
  new Intl.NumberFormat('en-US').format(value);

export const calculateOccupancy = (booked, capacity) => {
  if (!capacity || capacity <= 0) return 0;
  return Math.min(100, Math.round((booked / capacity) * 100));
};
