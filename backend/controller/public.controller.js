import Connection from '../model/connection.model.js';
import Job from '../model/job.model.js';
import Post from '../model/post.model.js';
import User, { DEMO_USERNAME } from '../model/user.model.js';
import { toPublicUrl } from '../utils/format.js';

// Visible without signing in, so it only sends each member's name, title and photo,
// and the public part of the latest open jobs.
export async function getLanding(req, res) {
  const [memberCount, postCount, connectionCount, jobCount, demoUser, members, jobs] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    Connection.countDocuments({ status: 'accepted' }),
    Job.countDocuments({ isOpen: true }),
    User.exists({ username: DEMO_USERNAME, isDemo: true }),
    User.find().sort({ createdAt: -1 }).limit(20).select('username jobTitle profileImage'),
    Job.find({ isOpen: true }).sort({ createdAt: -1 }).limit(4).select('title company location type workplace createdAt'),
  ]);
  res.json({
    memberCount,
    postCount,
    connectionCount,
    jobCount,
    demoAvailable: Boolean(demoUser),
    jobs: jobs.map((j) => ({
      id: j._id,
      title: j.title,
      company: j.company,
      location: j.location,
      type: j.type,
      workplace: j.workplace,
      createdAt: j.createdAt,
    })),
    members: members.map((m) => ({
      id: m._id,
      name: m.username,
      title: m.jobTitle ?? null,
      avatar: toPublicUrl(m.profileImage),
    })),
  });
}
