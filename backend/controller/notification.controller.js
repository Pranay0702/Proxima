import Notification, { formatNotification } from '../model/notification.model.js';

export async function getNotifications(req, res) {
  const notifications = await Notification.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('actor', 'username');
  res.json({
    notifications: notifications.map(formatNotification),
  });
}

export async function markAllRead(req, res) {
  await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true });
  res.json({ message: 'Notifications marked as read' });
}

export async function markRead(req, res) {
  await Notification.updateOne({ _id: req.params.id, user: req.user.id }, { isRead: true });
  res.json({ message: 'Notification marked as read' });
}
