// MongoDB connection via Mongoose.
// Establishes a single shared connection and ensures indexes (incl. 2dsphere) are built.

import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

export async function connectDatabase() {
  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    // eslint-disable-next-line no-console
    console.log(`[db] MongoDB connected → ${conn.connection.host}/${conn.connection.name}`);

    // Build indexes declared on the schemas (2dsphere geospatial index, unique email, etc.)
    await Promise.all(Object.values(conn.models).map((model) => model.createIndexes()));
    // eslint-disable-next-line no-console
    console.log('[db] Indexes ensured (including 2dsphere geospatial index).');

    return conn;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[db] MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
