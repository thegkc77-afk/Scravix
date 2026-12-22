import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { swaggerSpec } from './config/swagger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import addressRoutes from './routes/address.routes.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import calculatorRoutes from './routes/calculator.routes.js';
import { categoryRouter, materialRouter } from './routes/catalog.routes.js';
import { conversationRouter, messageRouter } from './routes/chat.routes.js';
import dealerRoutes from './routes/dealer.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import offerRoutes from './routes/offer.routes.js';
import orderRoutes from './routes/order.routes.js';
import pickupRoutes from './routes/pickup.routes.js';
import {
  contactRouter,
  faqRouter,
  newsletterRouter,
  policyRouter,
} from './routes/public.routes.js';
import ratesRoutes from './routes/rates.routes.js';
import reviewRoutes from './routes/review.routes.js';
import scrapRequestRoutes from './routes/scrapRequest.routes.js';
import { disputeRouter, supportRouter } from './routes/supportDispute.routes.js';
import transactionRoutes from './routes/transaction.routes.js';
import userRoutes from './routes/user.routes.js';
import { sanitizeObject } from './utils/sanitize.js';

export const createApp = () => {
  const app = express();

  // Required behind Render / reverse proxies for express-rate-limit & req.ip
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // NoSQL injection sanitization
  app.use((req, _res, next) => {
    if (req.body) req.body = sanitizeObject(req.body);
    if (req.query) req.query = sanitizeObject(req.query);
    next();
  });

  app.use('/uploads', express.static(path.resolve('uploads')));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Scravix API is running',
      data: { health: '/api/v1/health', docs: '/api-docs' },
    });
  });

  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Scravix API is healthy',
      data: { uptime: process.uptime(), env: env.NODE_ENV },
    });
  });

  app.use('/api/v1', apiLimiter);

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/addresses', addressRoutes);
  app.use('/api/v1/dealers', dealerRoutes);
  app.use('/api/v1/categories', categoryRouter);
  app.use('/api/v1/materials', materialRouter);
  app.use('/api/v1/rates', ratesRoutes);
  app.use('/api/v1/calculator', calculatorRoutes);
  app.use('/api/v1/scrap-requests', scrapRequestRoutes);
  app.use('/api/v1/offers', offerRoutes);
  app.use('/api/v1/pickups', pickupRoutes);
  app.use('/api/v1/orders', orderRoutes);
  app.use('/api/v1/transactions', transactionRoutes);
  app.use('/api/v1/reviews', reviewRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/conversations', conversationRouter);
  app.use('/api/v1/messages', messageRouter);
  app.use('/api/v1/support', supportRouter);
  app.use('/api/v1/disputes', disputeRouter);
  app.use('/api/v1/newsletter', newsletterRouter);
  app.use('/api/v1/contact', contactRouter);
  app.use('/api/v1/faqs', faqRouter);
  app.use('/api/v1/policies', policyRouter);
  app.use('/api/v1/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
