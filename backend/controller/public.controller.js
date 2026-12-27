import Connection from '../model/connection.model.js';
import Post from '../model/post.model.js';
import User, { DEMO_USERNAME } from '../model/user.model.js';
import { toPublicUrl } from '../utils/format.js';

// Visible without signing in, so it only sends each member's name, title and photo.
export async function getLanding(req, res) {
  const [memberCount, postCount, connectionCount, demoUser, members] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    Connection.countDocuments({ status: 'accepted' }),
    User.exists({ username: DEMO_USERNAME, isDemo: true }),
    User.find().sort({ createdAt: -1 }).limit(20).select('username jobTitle profileImage'),
  ]);
  res.json({
    memberCount,
    postCount,
    connectionCount,
    demoAvailable: Boolean(demoUser),
    members: members.map((m) => ({
      id: m._id,
      name: m.username,
      title: m.jobTitle ?? null,
      avatar: toPublicUrl(m.profileImage),
    })),
  });
}
