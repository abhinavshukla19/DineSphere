// Entry point — boots the DB, HTTP server and Socket.io real-time layer together.

import http from 'http';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { createApp } from './app.js';
import { initSockets } from './sockets/index.js';

async function start() {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);

  // Attach the WebSocket server to the same HTTP server.
  await initSockets(server, env.clientOrigins);

  server.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] DineSphere API listening on http://localhost:${env.port}`);
    // eslint-disable-next-line no-console
    console.log(`[server] REST → /api/v1   |   WebSocket → same origin   |   env: ${env.nodeEnv}`);
  });

  // Graceful shutdown.
  const shutdown = async (signal) => {
    // eslint-disable-next-line no-console
    console.log(`\n[server] ${signal} received — shutting down...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
