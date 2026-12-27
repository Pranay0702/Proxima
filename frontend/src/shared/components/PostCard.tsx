import { useState, type FormEvent } from 'react';
import { MessageSquare, Pencil, ThumbsUp, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import profile1 from '../../imgs/profile1.jpg';
import { commentPost, deletePost, editPost, errorMessage, likePost } from '../config/api';
import type { Post } from '../interfaces/register.interface';
import { timeAgo } from '../utils/timeAgo';
import { useLayout } from '../layouts/AuthLayout';
import MemberLink from './MemberLink';

interface PostCardProps {
  post: Post;
  onChange: (post: Post) => void;
  onDelete: () => void;
}

export default function PostCard({ post, onChange, onDelete }: PostCardProps) {
  const { profile } = useLayout();
  const isMine = profile?._id === post.author.id;
  const [draft, setDraft] = useState<string | null>(null); // the text being edited
  const [commenting, setCommenting] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleLike = async () => {
    try {
      const res = await likePost(post.id);
      onChange({ ...post, ...res.data });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const handleComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await commentPost(post.id, commentText);
      onChange(res.data.post);
      setCommentText('');
      setCommenting(false);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (draft === null) return;
    try {
      const res = await editPost(post.id, draft);
      onChange(res.data.post);
      setDraft(null);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await deletePost(post.id);
      onDelete();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <article className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center gap-4 mb-4">
        <img src={post.author.avatar || profile1} alt={post.author.name} className="w-11 h-11 rounded-full object-cover border border-slate-700" />
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-slate-200 text-sm"><MemberLink id={post.author.id}>{post.author.name}</MemberLink></h4>
          <p className="text-xs text-slate-400 truncate">{[post.author.title, post.author.company].filter(Boolean).join(' at ')}</p>
          <span className="text-[10px] text-slate-500 block mt-0.5">{timeAgo(post.createdAt)}{post.editedAt && ' · edited'}</span>
        </div>
        {isMine && (
          <div className="flex gap-1">
            <button type="button" aria-label="Edit post" onClick={() => setDraft(post.content)} className="p-2 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-slate-800/50 transition-colors">
              <Pencil className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Delete post" onClick={handleDelete} className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-800/50 transition-colors">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
      <div className="text-sm text-slate-300 leading-relaxed mb-4">
        {draft === null ? (
          <p className="whitespace-pre-wrap break-words">{post.content}</p>
        ) : (
          <form onSubmit={handleEdit} className="space-y-2">
            <textarea autoFocus aria-label="Edit post text" rows={3} maxLength={3000} value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full resize-y bg-slate-950/50 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none" />
            <div className="flex justify-end gap-2 text-xs font-semibold">
              <button type="button" onClick={() => setDraft(null)} className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200">Cancel</button>
              <button type="submit" disabled={!draft.trim() && !post.image} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50">Save</button>
            </div>
          </form>
        )}
        {post.image && (
          <img src={post.image} alt="post content" className="w-full rounded-xl mt-3 object-cover max-h-96" />
        )}
      </div>
      <div className="flex justify-between text-xs text-slate-500 border-b border-slate-850/80 pb-3 mb-3">
        <span>{post.likes} {post.likes === 1 ? 'like' : 'likes'}</span>
        <span>{post.comments} {post.comments === 1 ? 'comment' : 'comments'}</span>
      </div>
      <div className="flex items-center gap-6 text-xs font-semibold">
        <button className={`flex items-center gap-2 hover:text-indigo-400 transition-colors ${post.likedByUser ? 'text-indigo-400' : 'text-slate-400'}`}
          onClick={handleLike}>
          <ThumbsUp className="h-4 w-4" />
          {post.likedByUser ? 'Unlike' : 'Like'}
        </button>
        <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors" onClick={() => setCommenting(prev => !prev)}>
          <MessageSquare className="h-4 w-4" />
          Comment
        </button>
      </div>
      {commenting && (
        <form onSubmit={handleComment} className="flex gap-2 mt-4">
          <input
            autoFocus
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 min-w-0 bg-slate-950/50 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-500 transition-all outline-none"
          />
          <button type="submit" disabled={!commentText.trim()} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-4 py-2 font-medium text-xs transition-all disabled:opacity-50">Send</button>
        </form>
      )}
      {post.comments > 0 && <div className="space-y-2 mt-4 border-t border-slate-850/60 pt-4">
        {post.commentsList?.map(c => (
          <div key={c.id} className="text-xs bg-slate-950/40 border border-slate-850/50 rounded-xl p-3 text-slate-300 leading-relaxed">
            <MemberLink id={c.authorId} className="font-bold text-indigo-400">{c.authorName}</MemberLink>: {c.message}
          </div>
        ))}
      </div>}
    </article>
  );
}
