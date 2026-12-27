import mongoose from 'mongoose';
import { emitTo } from '../realtime.js';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['like', 'comment', 'connection', 'accepted', 'application'], required: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);

const TEXT = {
  like: ['New Like', 'liked your post'],
  comment: ['New Comment', 'commented on your post'],
  connection: ['Connection Request', 'sent you a connection request'],
  accepted: ['Request Accepted', 'accepted your connection request'],
  application: ['New Applicant', 'applied to your job'],
};

// Expects "actor" to be populated with the username.
export const formatNotification = (n) => ({
  id: n._id,
  actorId: n.actor?._id ?? null,
  type: n.type,
  title: TEXT[n.type][0],
  message: `${n.actor?.username ?? 'Someone'} ${TEXT[n.type][1]}`,
  createdAt: n.createdAt,
  isRead: n.isRead,
});

// Saves a notification and shows it right away if the member is online.
// A failed notification must not fail the like, comment or request behind it.
export async function notify({ user, actor, type }) {
  if (String(user) === String(actor)) return;
  try {
    const notification = await Notification.create({ user, actor, type });
    await notification.populate('actor', 'username');
    emitTo(user, 'notification', formatNotification(notification));
  } catch (e) {
    console.error('Could not create notification:', e);
  }
}

export default Notification;
