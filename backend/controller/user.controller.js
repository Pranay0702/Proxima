import User from '../model/user.model.js';
import Connection, { pairKey, statusFor } from '../model/connection.model.js';
import bcrypt from 'bcryptjs';
import fs from 'fs/promises';
import { formatUser, isDuplicateKeyError, searchRegex } from '../utils/format.js';
import { storeImage } from '../utils/storage.js';

const queryText = (value) => (typeof value === 'string' ? value.trim() : '');

export async function getUserList(req, res) {
  const search = queryText(req.query.search);
  const location = queryText(req.query.location);
  const industry = queryText(req.query.industry);
  const experience = queryText(req.query.experience);
  const conditions = [{ _id: { $ne: req.user.id } }];

  const matchAny = (value, fields) => {
    const regex = searchRegex(value);
    return { $or: fields.map((field) => ({ [field]: regex })) };
  };
  if (search) conditions.push(matchAny(search, ['username', 'location', 'jobTitle', 'company', 'skills']));
  if (location) conditions.push(matchAny(location, ['location']));
  if (industry) conditions.push(matchAny(industry, ['jobTitle', 'company']));
  if (experience) {
    conditions.push(matchAny(experience, [
      'jobTitle', 'experience.title', 'experience.company', 'experience.duration', 'experience.description',
    ]));
  }

  const [users, connections] = await Promise.all([
    // Email and phone are private: other members never receive them.
    User.find({ $and: conditions }).select('-password -__v -email -phone').sort({ createdAt: -1 }).limit(100),
    Connection.find({ $or: [{ from: req.user.id }, { to: req.user.id }] }),
  ]);

  const statusByUser = new Map(connections.map((c) => {
    const other = String(c.from) === req.user.id ? c.to : c.from;
    return [String(other), statusFor(c, req.user.id)];
  }));

  res.json({
    users: users.map((u) => ({ ...formatUser(u), connectionStatus: statusByUser.get(String(u._id)) ?? 'none' })),
  });
}

const countConnections = (userId) => Connection.countDocuments({
  status: 'accepted',
  $or: [{ from: userId }, { to: userId }],
});

// Another member's profile, without their private contact details.
export async function getUserById(req, res) {
  const user = await User.findById(req.params.id).select('-password -__v -email -phone');
  if (!user) return res.status(404).json({ message: 'Member not found' });
  const [connectionCount, connection] = await Promise.all([
    countConnections(user._id),
    Connection.findOne({ pair: pairKey(req.user.id, user._id) }),
  ]);
  res.json({
    user: { ...formatUser(user), connectionCount, connectionStatus: statusFor(connection, req.user.id) },
  });
}

export async function getProfile(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: 'User not found' });
  const connectionCount = await countConnections(user._id);
  res.json({ user: { ...formatUser(user), connectionCount } });
}

export async function updateUser(req, res) {
  const files = [req.files?.profileImage?.[0], req.files?.coverImage?.[0]].filter(Boolean);
  // Do not keep uploaded images when the update is rejected.
  const reject = async (status, message) => {
    await Promise.all(files.map((file) => fs.unlink(file.path).catch(() => {})));
    return res.status(status).json({ message });
  };

  const body = req.body ?? {};
  const user = await User.findById(req.user.id);
  if (!user) return reject(401, 'User not found');

  // Every visitor shares the demo account, so nobody may lock the others out of it.
  const changesLogin = body.password || ['username', 'email'].some((f) => body[f] !== undefined && body[f] !== user[f]);
  if (user.isDemo && changesLogin) {
    return reject(403, 'The demo account cannot change its username, email or password');
  }

  for (const field of ['username', 'email']) {
    if (body[field] === undefined) continue;
    if (!body[field].trim()) return reject(400, `${field} cannot be empty`);
    user[field] = body[field].trim();
  }
  // These are optional, so an empty string clears them.
  for (const field of ['location', 'jobTitle', 'company', 'phone', 'description']) {
    if (body[field] !== undefined) user[field] = body[field];
  }
  for (const field of ['skills', 'experience', 'education']) {
    if (body[field] === undefined) continue;
    try {
      const list = JSON.parse(body[field]);
      if (!Array.isArray(list)) throw new Error('not a list');
      user[field] = list;
    } catch {
      return reject(400, `Invalid ${field}`);
    }
  }

  if (body.password) {
    if (body.password.length < 6) return reject(400, 'Password must be at least 6 characters');
    if (!body.currentPassword || !(await bcrypt.compare(body.currentPassword, user.password))) {
      return reject(400, 'Current password is incorrect');
    }
    user.password = await bcrypt.hash(body.password, 10);
  }

  try {
    await user.save();
  } catch (e) {
    if (isDuplicateKeyError(e)) return reject(400, 'Username or email already taken');
    if (e.name === 'ValidationError') return reject(400, e.message);
    await reject(500, 'Internal server error');
    return console.error(e);
  }

  // Photos come last, so a rejected change above never replaces the current photo.
  if (files.length > 0) {
    try {
      for (const field of ['profileImage', 'coverImage']) {
        const file = req.files[field]?.[0];
        if (file) user[field] = await storeImage(file, `${user._id}-${field}`);
      }
      await user.save();
    } catch (e) {
      console.error('Could not store image:', e.message);
      return reject(502, 'Your details were saved, but the photo could not be uploaded. Please try again.');
    }
  }
  res.json({ user: formatUser(user) });
}
