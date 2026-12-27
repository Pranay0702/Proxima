import Connection, { pairKey } from '../model/connection.model.js';
import User from '../model/user.model.js';
import { notify } from '../model/notification.model.js';
import { isDuplicateKeyError } from '../utils/format.js';

// Sends a request, or accepts the one the other person already sent.
export async function connect(req, res) {
  const me = req.user.id;
  const other = req.params.userId;
  if (me === other) return res.status(400).json({ message: 'You cannot connect with yourself' });
  if (!(await User.exists({ _id: other }))) return res.status(404).json({ message: 'User not found' });

  const accepted = await Connection.findOneAndUpdate(
    { from: other, to: me, status: 'pending' },
    { status: 'accepted' },
  );
  if (accepted) {
    await notify({ user: other, actor: me, type: 'accepted' });
    return res.json({ connectionStatus: 'connected' });
  }

  try {
    await Connection.create({ pair: pairKey(me, other), from: me, to: other });
  } catch (e) {
    if (isDuplicateKeyError(e)) return res.status(409).json({ message: 'You already have a connection or request with this person' });
    throw e;
  }
  await notify({ user: other, actor: me, type: 'connection' });
  res.status(201).json({ connectionStatus: 'pending' });
}

// Withdraws a request, declines one, or removes a connection.
export async function disconnect(req, res) {
  await Connection.deleteOne({ pair: pairKey(req.user.id, req.params.userId) });
  res.json({ connectionStatus: 'none' });
}
