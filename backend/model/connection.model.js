import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema({
  // "smallerId:largerId", so two people can only ever share one connection.
  pair: { type: String, required: true, unique: true },
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['pending', 'accepted'], default: 'pending' },
}, { timestamps: true });

export const pairKey = (a, b) => [String(a), String(b)].sort().join(':');

export default mongoose.model('Connection', connectionSchema);
