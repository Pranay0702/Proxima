import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  pair: { type: String, required: true }, // same key as the connection between the two members
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true, maxlength: 2000 },
  readAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

messageSchema.index({ pair: 1, createdAt: -1, _id: -1 });
messageSchema.index({ to: 1, readAt: 1 });

export default mongoose.model('Message', messageSchema);
