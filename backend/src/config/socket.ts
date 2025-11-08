import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import { AuthenticatedRequest } from '../types';
import jwt from 'jsonwebtoken';
import { env } from './env';

export const initializeSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.cors.origin,
      credentials: true,
    },
  });

  // Authentication middleware for Socket.IO
  io.use((socket: any, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, env.jwt.accessSecret);
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: any) => {
    console.log(`User connected: ${socket.user.id}`);

    // Join user-specific room
    socket.join(`user:${socket.user.id}`);

    // Join admin room if user is admin
    if (socket.user.role === 'admin') {
      socket.join('admins');
    }

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });

  return io;
};

export const emitNotification = (
  io: Server,
  userId: string,
  notification: {
    type: string;
    message: string;
    data?: any;
  }
): void => {
  io.to(`user:${userId}`).emit('notification', notification);
};

export const emitAdminNotification = (
  io: Server,
  notification: {
    type: string;
    message: string;
    data?: any;
  }
): void => {
  io.to('admins').emit('admin-notification', notification);
};

