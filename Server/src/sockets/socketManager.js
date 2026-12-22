import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Conversation } from '../models/Conversation.js';
import { Order } from '../models/Order.js';

let ioInstance = null;

export const initSocketIO = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
      socket.userId = decoded.sub;
      socket.userRole = decoded.role;
      return next();
    } catch {
      return next(new Error('Invalid socket token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);

    socket.on('join_order', async (orderId) => {
      const order = await Order.findById(orderId).populate('dealerId', 'userId');
      if (!order) return;
      const isAuthorized =
        socket.userRole === 'admin' ||
        order.customerId.toString() === socket.userId ||
        order.dealerId?.userId?.toString() === socket.userId;
      if (isAuthorized) {
        socket.join(`order:${orderId}`);
      }
    });

    socket.on('join_conversation', async (conversationId) => {
      const convo = await Conversation.findById(conversationId);
      if (!convo) return;
      const isParticipant = convo.participants.some((p) => p.toString() === socket.userId);
      if (isParticipant) {
        socket.join(`conversation:${conversationId}`);
      }
    });
  });

  return ioInstance;
};

export const emitToUser = (userId, event, payload) => {
  if (ioInstance) {
    ioInstance.to(`user:${userId}`).emit(event, payload);
  }
};

export const emitToOrder = (orderId, event, payload) => {
  if (ioInstance) {
    ioInstance.to(`order:${orderId}`).emit(event, payload);
  }
};

export const emitToConversation = (conversationId, event, payload) => {
  if (ioInstance) {
    ioInstance.to(`conversation:${conversationId}`).emit(event, payload);
  }
};
