import http from 'node:http';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { initSocketIO } from './sockets/socketManager.js';

const start = async () => {
  if (env.NODE_ENV === 'production' && env.MONGODB_URI.includes('127.0.0.1')) {
    throw new Error(
      'MONGODB_URI is not configured for production. Set your MongoDB Atlas connection string in Render Environment Variables.'
    );
  }
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);
  initSocketIO(server);

  server.listen(env.PORT, () => {
    console.log(`Scravix API server running on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async () => {
    console.log('Shutting down gracefully...');
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch((err) => {
  console.error('Failed to start Scravix server:', err);
  process.exit(1);
});
