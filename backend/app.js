import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import authRoutes from './routes/auth.route.js';
import userRoutes from './routes/user.route.js';
import postRoutes from './routes/post.route.js';
import connectionRoutes from './routes/connection.route.js';
import notificationRoutes from './routes/notification.route.js';
import jobRoutes from './routes/job.route.js';
import messageRoutes from './routes/message.route.js';
import publicRoutes from './routes/public.route.js';
import { UPLOAD_DIR } from './middleware/upload.middleware.js';
import { allowedOrigins } from './utils/origins.js';

const app = express();

app.use(cors({
  origin: allowedOrigins(),
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/', (req, res) => {
  res.send('Welcome to the backend server!');
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/public', publicRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

// Express 5 forwards errors thrown by async handlers here.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large. Max 2MB.' : err.message;
    return res.status(400).json({ message });
  }
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid value' });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
