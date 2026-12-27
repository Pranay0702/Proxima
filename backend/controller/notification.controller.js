import Notification from '../model/notification.model.js';

const TEXT = {
  like: ['New Like', 'liked your post'],
  comment: ['New Comment', 'commented on your post'],
  connection: ['Connection Request', 'sent you a connection request'],
  accepted: ['Request Accepted', 'accepted your connection request'],
};

export async function getNotifications(req, res) {
  const notifications = await Notification.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('actor', 'username');
  res.json({
    notifications: notifications.map((n) => ({
      id: n._id,
      actorId: n.actor?._id ?? null,
      type: n.type,
      title: TEXT[n.type][0],
      message: `${n.actor?.username ?? 'Someone'} ${TEXT[n.type][1]}`,
      createdAt: n.createdAt,
      isRead: n.isRead,
    })),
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
