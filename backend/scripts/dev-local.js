// Runs the backend against a MongoDB started on this machine, so no Atlas account
// or MongoDB install is needed. Data is kept in backend/.data between runs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const dbPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.data');
fs.mkdirSync(dbPath, { recursive: true });

console.log('Starting local MongoDB (the first run downloads it)...');
const mongo = await MongoMemoryServer.create({
  instance: { port: 27018, dbName: 'proxima', dbPath, storageEngine: 'wiredTiger' },
});

const stop = async () => {
  await mongo.stop({ doCleanup: false });
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

process.env.MONGO_URI = `${mongo.getUri()}proxima`;
await import('../index.js');
