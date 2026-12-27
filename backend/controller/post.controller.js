import fs from 'fs/promises';
import Post from '../model/post.model.js';
import { notify } from '../model/notification.model.js';
import { toPublicUrl } from '../utils/format.js';
import { beforeCursor, NEWEST_FIRST, toPage } from '../utils/pagination.js';
import { removeImage, storeImage } from '../utils/storage.js';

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
    editedAt: post.editedAt ?? null,
    author: {
      id: post.author?._id ?? null,
      name: post.author?.username ?? 'Deleted User',
      avatar: toPublicUrl(post.author?.profileImage),
      title: post.author?.jobTitle ?? null,
      company: post.author?.company ?? null,
    },
  };
}

const PAGE_SIZE = 10;

// Newest posts first, or one member's posts with ?author=<id>. Pass nextCursor back for more.
export async function getPosts(req, res) {
  const { author, cursor } = req.query;
  const found = await Post.find({
    ...(typeof author === 'string' && { author }),
    ...beforeCursor(cursor),
  })
    .sort(NEWEST_FIRST)
    .limit(PAGE_SIZE + 1)
    .populate('author', AUTHOR_FIELDS)
    .populate('comments.author', 'username');
  const { page, nextCursor } = toPage(found, PAGE_SIZE);
  res.json({ posts: page.map((post) => formatPost(post, req.user.id)), nextCursor });
}

export async function createPost(req, res) {
  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
  if (!content && !req.file) return res.status(400).json({ message: 'Write something or add a photo' });

  const post = new Post({ author: req.user.id, content });
  try {
    await post.validate();
    if (req.file) post.image = await storeImage(req.file, `post-${post._id}`);
  } catch (e) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    if (e.name === 'ValidationError') return res.status(400).json({ message: 'Posts can be up to 3000 characters' });
    console.error('Could not store image:', e.message);
    return res.status(502).json({ message: 'The photo could not be uploaded. Please try again.' });
  }
  await post.save();
  await post.populate('author', AUTHOR_FIELDS);
  res.status(201).json({ post: formatPost(post, req.user.id) });
}

// Only the author can change or delete a post. Others get the same answer as for a missing one.
export async function editPost(req, res) {
  const post = await Post.findOne({ _id: req.params.id, author: req.user.id })
    .populate('author', AUTHOR_FIELDS)
    .populate('comments.author', 'username');
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
  if (!content && !post.image) return res.status(400).json({ message: 'Post cannot be empty' });
  if (content.length > 3000) return res.status(400).json({ message: 'Posts can be up to 3000 characters' });
  if (content !== post.content) {
    post.content = content;
    post.editedAt = new Date();
    await post.save();
  }
  res.json({ post: formatPost(post, req.user.id) });
}

export async function deletePost(req, res) {
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.user.id });
  if (!post) return res.status(404).json({ message: 'Post not found' });
  await removeImage(post.image, `post-${post._id}`);
  res.json({ message: 'Post deleted' });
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
