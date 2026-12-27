// Fills the database with demo members, posts and connections.
//   npm run seed         uses MONGO_URI from .env
//   npm run seed:local   uses the database started by "npm run dev:local"
// Running it again resets the demo. Accounts people registered are left alone.
import 'dotenv/config';
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Application from '../model/application.model.js';
import Connection, { pairKey } from '../model/connection.model.js';
import Job from '../model/job.model.js';
import Message from '../model/message.model.js';
import Notification from '../model/notification.model.js';
import Post from '../model/post.model.js';
import User from '../model/user.model.js';
import { connections, jobs, members, messages, posts } from './seed-data.js';

const HOUR = 60 * 60 * 1000;
const uri = process.argv.includes('--local') ? 'mongodb://127.0.0.1:27018/proxima' : process.env.MONGO_URI;

async function removeOldDemo() {
  const ids = await User.find({ isDemo: true }).distinct('_id');
  await Post.deleteMany({ author: { $in: ids } });
  await Connection.deleteMany({ $or: [{ from: { $in: ids } }, { to: { $in: ids } }] });
  await Notification.deleteMany({ $or: [{ user: { $in: ids } }, { actor: { $in: ids } }] });
  await Message.deleteMany({ $or: [{ from: { $in: ids } }, { to: { $in: ids } }] });
  const jobIds = await Job.find({ postedBy: { $in: ids } }).distinct('_id');
  await Application.deleteMany({ $or: [{ job: { $in: jobIds } }, { applicant: { $in: ids } }] });
  await Job.deleteMany({ _id: { $in: jobIds } });
  // Take back what demo members did on posts by real members.
  for (const post of await Post.find({ $or: [{ likedBy: { $in: ids } }, { 'comments.author': { $in: ids } }] })) {
    const isDemo = (id) => ids.some((demoId) => demoId.equals(id));
    const kept = post.likedBy.filter((id) => !isDemo(id));
    post.likes -= post.likedBy.length - kept.length;
    post.likedBy = kept;
    post.comments = post.comments.filter((c) => !isDemo(c.author));
    await post.save();
  }
  await User.deleteMany({ _id: { $in: ids } });
}

async function seed() {
  const taken = await User.findOne({ isDemo: { $ne: true }, username: { $in: members.map((m) => m.username) } });
  if (taken) throw new Error(`A real account already uses the name "${taken.username}". Nothing was changed.`);

  await removeOldDemo();

  const now = Date.now();
  // Nobody knows this password: visitors enter through the demo button.
  const password = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
  const users = await User.create(members.map((m) => ({ ...m, password, isDemo: true })), { ordered: true });

  const notifications = [];
  const addNotification = (user, actor, type, createdAt) => {
    if (user !== actor) notifications.push({ user: users[user], actor: users[actor], type, createdAt });
  };

  for (const { author, hoursAgo, content, image, likes, comments } of posts) {
    const createdAt = new Date(now - hoursAgo * HOUR);
    const later = new Date(now - (hoursAgo * HOUR) / 2);
    await Post.create({
      author: users[author],
      content,
      image,
      createdAt,
      likes: likes.length,
      likedBy: likes.map((i) => users[i]),
      comments: comments.map(([i, message]) => ({ author: users[i], message, createdAt: later })),
    });
    likes.forEach((i) => addNotification(author, i, 'like', later));
    comments.forEach(([i]) => addNotification(author, i, 'comment', later));
  }

  for (const [status, pairs] of Object.entries(connections)) {
    for (const [from, to] of pairs) {
      await Connection.create({ pair: pairKey(users[from]._id, users[to]._id), from: users[from], to: users[to], status });
      if (status === 'pending') addNotification(to, from, 'connection', new Date(now - HOUR));
    }
  }
  for (const { postedBy, daysAgo, applicants, ...job } of jobs) {
    const { _id } = await Job.create({ ...job, postedBy: users[postedBy], createdAt: new Date(now - daysAgo * 24 * HOUR) });
    for (const [i, note] of applicants) {
      const createdAt = new Date(now - daysAgo * 12 * HOUR);
      await Application.create({ job: _id, applicant: users[i], note, createdAt });
      addNotification(postedBy, i, 'application', createdAt);
    }
  }
  await Notification.create(notifications);

  await Message.create(messages.map(({ with: other, minutesAgo, me, text, unread }) => {
    const createdAt = new Date(now - minutesAgo * 60 * 1000);
    return {
      pair: pairKey(users[0]._id, users[other]._id),
      from: me ? users[0] : users[other],
      to: me ? users[other] : users[0],
      text,
      createdAt,
      readAt: unread ? null : createdAt,
    };
  }));
  console.log(`✅ Demo ready: ${users.length} members, ${posts.length} posts, ${jobs.length} jobs`);
}

try {
  if (!uri) throw new Error('MONGO_URI is not set in .env');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  await User.init(); // the unique name rule must exist before accounts are added
  await seed();
} catch (error) {
  console.error('❌ Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
