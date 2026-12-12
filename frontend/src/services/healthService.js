import api from './api';

export const fetchHealthStatus = async () => {
  const { data } = await api.get('/health');
  return data;
};
