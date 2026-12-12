import mongoose from 'mongoose';
import env from './env.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const getDatabaseStatus = () => {
  if (!env.mongoUri) {
    return 'not_configured';
  }
  return READY_STATES[mongoose.connection.readyState] || 'unknown';
};

export const connectDatabase = async () => {
  if (!env.mongoUri) {
    console.warn(
      '[Database] MONGODB_URI is not set. Server will run without an active MongoDB connection.'
    );
    return null;
  }

  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] Connected to MongoDB: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[Database] Connection failed: ${error.message}`);
    if (env.nodeEnv === 'production') {
      throw error;
    }
    return null;
  }
};
