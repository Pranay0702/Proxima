import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['like', 'comment', 'connection', 'accepted'], required: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);

// A failed notification must not fail the like, comment or request behind it.
export async function notify({ user, actor, type }) {
  if (String(user) === String(actor)) return;
  try {
    await Notification.create({ user, actor, type });
  } catch (e) {
    console.error('Could not create notification:', e);
  }
}

export default Notification;
