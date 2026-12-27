import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import Connection, { areConnected } from './model/connection.model.js';
import { allowedOrigins } from './utils/origins.js';

let io;
const MAX_TIMER = 2 ** 31 - 1;
const room = (userId) => `user:${userId}`;

// Sends an event to every tab and device a member has open.
export function emitTo(userId, event, data) {
  io?.to(room(userId)).emit(event, data);
}

export const isOnline = (userId) => Boolean(io?.sockets.adapter.rooms.has(room(userId)));

async function announcePresence(userId, online) {
  try {
    const connections = await Connection.find({ status: 'accepted', $or: [{ from: userId }, { to: userId }] });
    for (const c of connections) {
      emitTo(String(c.from) === userId ? c.to : c.from, 'presence', { userId, online });
    }
  } catch (e) {
    console.error('Could not announce presence:', e.message);
  }
}

export function startRealtime(httpServer) {
  io = new Server(httpServer, { cors: { origin: allowedOrigins(), credentials: true } });

  io.use((socket, next) => {
    try {
      const { id, exp } = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      socket.data.userId = id;
      socket.data.expiresAt = exp * 1000;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, expiresAt } = socket.data;
    const firstTab = !isOnline(userId);
    socket.join(room(userId));
    if (firstTab) announcePresence(userId, true);

    // A live connection must not outlast the login it was opened with.
    const expiry = setTimeout(() => socket.disconnect(true), Math.min(expiresAt - Date.now(), MAX_TIMER));

    let lastTyping = 0;
    socket.on('typing', async (to) => {
      if (typeof to !== 'string' || Date.now() - lastTyping < 1000) return;
      lastTyping = Date.now();
      if (await areConnected(userId, to).catch(() => false)) emitTo(to, 'typing', { userId });
    });

    socket.on('disconnect', () => {
      clearTimeout(expiry);
      if (!isOnline(userId)) announcePresence(userId, false);
    });
  });
}
