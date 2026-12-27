import Post from '../model/post.model.js';
import { notify } from '../model/notification.model.js';
import { toPublicUrl } from '../utils/format.js';

const AUTHOR_FIELDS = 'username profileImage jobTitle company';

function formatPost(post, userId) {
  return {
    id: post._id,
    content: post.content,
    image: toPublicUrl(post.image),
    likes: post.likes,
    likedByUser: post.likedBy.some((id) => String(id) === userId),
    comments: post.comments.length,
    commentsList: post.comments.map((c) => ({
      id: c._id,
      authorId: c.author?._id ?? null,
      authorName: c.author?.username ?? 'Deleted User',
      message: c.message,
    })),
    createdAt: post.createdAt,
    author: {
      id: post.author?._id ?? null,
      name: post.author?.username ?? 'Deleted User',
      avatar: toPublicUrl(post.author?.profileImage),
      title: post.author?.jobTitle ?? null,
      company: post.author?.company ?? null,
    },
  };
}

// All posts, or one member's posts with ?author=<id>.
export async function getPosts(req, res) {
  const { author } = req.query;
  const posts = await Post.find(typeof author === 'string' ? { author } : {})
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('author', AUTHOR_FIELDS)
    .populate('comments.author', 'username');
  res.json({ posts: posts.map((post) => formatPost(post, req.user.id)) });
}

export async function createPost(req, res) {
  const { content } = req.body ?? {};
  if (typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ message: 'Post content is required' });
  }
  const post = await Post.create({ author: req.user.id, content });
  await post.populate('author', AUTHOR_FIELDS);
  res.status(201).json({ post: formatPost(post, req.user.id) });
}

// Likes the post, or removes the like if this user already liked it.
export async function likePost(req, res) {
  const { id } = req.params;
  const userId = req.user.id;
  // Each update only matches in one state, so quick double clicks cannot count twice.
  let post = await Post.findOneAndUpdate(
    { _id: id, likedBy: { $ne: userId } },
    { $addToSet: { likedBy: userId }, $inc: { likes: 1 } },
    { returnDocument: 'after' },
  );
  const liked = Boolean(post);
  if (liked) {
    await notify({ user: post.author, actor: userId, type: 'like' });
  } else {
    post = await Post.findOneAndUpdate(
      { _id: id, likedBy: userId },
      { $pull: { likedBy: userId }, $inc: { likes: -1 } },
      { returnDocument: 'after' },
    );
  }
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json({ likes: post.likes, likedByUser: liked });
}

export async function commentPost(req, res) {
  const { message } = req.body ?? {};
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ message: 'Comment cannot be empty' });
  }
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { author: req.user.id, message: message.trim() } } },
    { returnDocument: 'after' },
  )
    .populate('author', AUTHOR_FIELDS)
    .populate('comments.author', 'username');
  if (!post) return res.status(404).json({ message: 'Post not found' });

  if (post.author) await notify({ user: post.author._id, actor: req.user.id, type: 'comment' });
  res.status(201).json({ post: formatPost(post, req.user.id) });
}
