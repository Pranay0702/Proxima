import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema({
  // "smallerId:largerId", so two people can only ever share one connection.
  pair: { type: String, required: true, unique: true },
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['pending', 'accepted'], default: 'pending' },
}, { timestamps: true });

// The connection as seen by one of its two members.
export function statusFor(connection, userId) {
  if (!connection) return 'none';
  if (connection.status === 'accepted') return 'connected';
  return String(connection.from) === String(userId) ? 'pending' : 'incoming';
}

export const pairKey = (a, b) => [String(a), String(b)].sort().join(':');

const Connection = mongoose.model('Connection', connectionSchema);

export const areConnected = async (a, b) =>
  Boolean(await Connection.exists({ pair: pairKey(a, b), status: 'accepted' }));

export default Connection;
