import 'dotenv/config';
import app from './app';
import config from './config';
import { Logger } from './infrastructure/logging/Logger';

const server = app.listen(config.port, () => {
  Logger.info(`Payment Gateway API started`, {
    port: config.port,
    environment: config.nodeEnv,
    apiDocs: `http://localhost:${config.port}/api-docs`,
  });
  console.log(`Server running on port ${config.port}`);
  console.log(`API Docs: http://localhost:${config.port}/api-docs`);
});

process.on('SIGTERM', () => {
  Logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  Logger.info('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    process.exit(0);
  });
});

process.on('unhandledRejection', (reason: Error) => {
  Logger.error('Unhandled Rejection', { error: reason.message, stack: reason.stack });
});

process.on('uncaughtException', (error: Error) => {
  Logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  process.exit(1);
});

export default app;
