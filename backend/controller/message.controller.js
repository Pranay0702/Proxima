import mongoose from 'mongoose';
import Connection, { areConnected, pairKey } from '../model/connection.model.js';
import Message from '../model/message.model.js';
import User from '../model/user.model.js';
import { emitTo, isOnline } from '../realtime.js';
import { toPublicUrl } from '../utils/format.js';
import { beforeCursor, NEWEST_FIRST, toPage } from '../utils/pagination.js';

const PAGE_SIZE = 30;

const formatMessage = (m) => ({
  id: m._id,
  from: m.from,
  to: m.to,
  text: m.text,
  readAt: m.readAt,
  createdAt: m.createdAt,
});

// Everyone the member can message, plus anyone they already have messages with.
export async function getConversations(req, res) {
  const me = new mongoose.Types.ObjectId(req.user.id);
  const [connections, threads] = await Promise.all([
    Connection.find({ status: 'accepted', $or: [{ from: me }, { to: me }] }),
    Message.aggregate([
      { $match: { $or: [{ from: me }, { to: me }] } },
      { $sort: { createdAt: -1, _id: -1 } },
      {
        $group: {
          _id: { $cond: [{ $eq: ['$from', me] }, '$to', '$from'] },
          last: { $first: '$$ROOT' },
          unread: { $sum: { $cond: [{ $and: [{ $eq: ['$to', me] }, { $eq: ['$readAt', null] }] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const connected = new Set(connections.map((c) => String(me.equals(c.from) ? c.to : c.from)));
  const threadByUser = new Map(threads.map((t) => [String(t._id), t]));
  const users = await User.find({ _id: { $in: [...new Set([...connected, ...threadByUser.keys()])] } })
    .select('username jobTitle profileImage');

  const conversations = users.map((u) => {
    const id = String(u._id);
    const thread = threadByUser.get(id);
    return {
      user: { id, name: u.username, title: u.jobTitle ?? null, avatar: toPublicUrl(u.profileImage) },
      canMessage: connected.has(id),
      online: connected.has(id) && isOnline(id),
      lastMessage: thread ? formatMessage(thread.last) : null,
      unread: thread?.unread ?? 0,
    };
  });
  conversations.sort((a, b) => (b.lastMessage?.createdAt ?? 0) - (a.lastMessage?.createdAt ?? 0));
  res.json({ conversations });
}

export async function getUnreadCount(req, res) {
  res.json({ unread: await Message.countDocuments({ to: req.user.id, readAt: null }) });
}

// One conversation, newest messages first.
export async function getMessages(req, res) {
  const found = await Message.find({ pair: pairKey(req.user.id, req.params.userId), ...beforeCursor(req.query.cursor) })
    .sort(NEWEST_FIRST)
    .limit(PAGE_SIZE + 1);
  const { page, nextCursor } = toPage(found, PAGE_SIZE);
  res.json({ messages: page.map(formatMessage), nextCursor });
}

export async function sendMessage(req, res) {
  const me = req.user.id;
  const other = req.params.userId;
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ message: 'Message cannot be empty' });
  if (text.length > 2000) return res.status(400).json({ message: 'Messages can be up to 2000 characters' });
  if (!(await areConnected(me, other))) {
    return res.status(403).json({ message: 'You can only message your connections' });
  }

  const message = formatMessage(await Message.create({ pair: pairKey(me, other), from: me, to: other, text }));
  emitTo(other, 'message', message);
  emitTo(me, 'message', message); // the sender's other tabs
  res.status(201).json({ message });
}

export async function markMessagesRead(req, res) {
  const me = req.user.id;
  const other = req.params.userId;
  const readAt = new Date();
  const result = await Message.updateMany({ pair: pairKey(me, other), to: me, readAt: null }, { readAt });
  if (result.modifiedCount > 0) {
    emitTo(other, 'read', { by: me, readAt });
    emitTo(me, 'unread'); // tells every tab to refresh its unread badge
  }
  res.json({ marked: result.modifiedCount });
}
