import env from '../config/env.js';
import { getDatabaseStatus } from '../config/db.js';

export const getHealth = (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'VenueFlow API',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: getDatabaseStatus(),
    },
  });
};
