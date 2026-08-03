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

    // Reconcile indexes declared on the schemas (2dsphere geospatial index, unique email, etc.).
    // syncIndexes() — not createIndexes() — so that when a schema changes an index's options
    // (e.g. orderCode gaining `unique: true`), the stale index is dropped and rebuilt rather
    // than throwing "existing index has the same name as the requested index".
    // Index sync is best-effort: the connection already succeeded, so a sync hiccup should
    // surface as a warning, not take the whole server down.
    try {
      await Promise.all(Object.values(conn.models).map((model) => model.syncIndexes()));
      // eslint-disable-next-line no-console
      console.log('[db] Indexes synced (including 2dsphere geospatial index).');
    } catch (indexErr) {
      // eslint-disable-next-line no-console
      console.warn('[db] Index sync warning (continuing):', indexErr.message);
    }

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
