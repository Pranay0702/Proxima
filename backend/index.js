import { createServer } from 'http';
import app from './app.js';
import { startRealtime } from './realtime.js';
import mongoose from 'mongoose';

const PORT = process.env.PORT || process.env.port || 3000;

for (const name of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(`❌ ${name} is not set. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

try {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('✅ Connected to MongoDB');
} catch (error) {
  console.error('❌ MongoDB connection error:', error.message);
  process.exit(1);
}

const server = createServer(app);
startRealtime(server);
server.on('error', (error) => {
  console.error(`❌ Could not start on port ${PORT}:`, error.message);
  process.exit(1);
});
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${server.address().port}`);
});
