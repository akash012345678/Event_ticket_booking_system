import { useEffect, useState } from 'react';
import { fetchHealthStatus } from '../services/healthService';

export const useHealthCheck = () => {
  const [status, setStatus] = useState('checking');
  const [details, setDetails] = useState(null);

  useEffect(() => {
    let active = true;

    const check = async () => {
      try {
        const data = await fetchHealthStatus();
        if (active) {
          setStatus(data?.status === 'ok' ? 'online' : 'degraded');
          setDetails(data);
        }
      } catch {
        if (active) {
          setStatus('offline');
          setDetails(null);
        }
      }
    };

    check();
    return () => {
      active = false;
    };
  }, []);

  return { status, details };
};
