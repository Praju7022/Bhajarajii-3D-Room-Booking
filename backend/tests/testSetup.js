process.env.NODE_ENV = 'test';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const setupTestDB = async () => {
  const mongoUri = process.env.TEST_MONGO_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/krung_travel_test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }
};

export const teardownTestDB = async () => {
  // Keep connection open during parallel file runs; Node naturally closes on exit
};
