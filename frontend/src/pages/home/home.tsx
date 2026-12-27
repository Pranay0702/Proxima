import profile1 from '../../imgs/profile1.jpg';
import type { ConnectionStatus, Post, User1 } from '../../shared/interfaces/register.interface';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, Users, BookOpen, ThumbsUp, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSearch } from '../../shared/context/SearchContext.tsx';
import { useLayout } from '../../shared/layouts/AuthLayout';
import { commentPost, createPost, errorMessage, getPosts, getUsers, likePost } from '../../shared/config/api';
import { timeAgo } from '../../shared/utils/timeAgo';
import ConnectButton from '../../shared/components/ConnectButton';

export default function Home() {
  const { searchTerm } = useSearch();
  const { profile: currentProfile } = useLayout();
  const [users, setUsers] = useState<User1[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [posting, setPosting] = useState(false);
  const [commentingOn, setCommentingOn] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const postInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getPosts()
      .then(res => setPosts(res.data.posts))
      .catch(error => toast.error(errorMessage(error), { toastId: 'posts' }))
      .finally(() => setLoadingPosts(false));
  }, []);

  // Waits for a pause in typing, and drops replies to searches that are out of date.
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await getUsers({ search: searchTerm }, controller.signal);
        const found = res.data.users;
        setUsers(searchTerm.trim()
          ? found.slice(0, 10)
          : found.filter(u => u.connectionStatus !== 'connected').sort(() => 0.5 - Math.random()).slice(0, 3));
      } catch (error) {
        if (!controller.signal.aborted) console.error('Error fetching users:', error);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm]);

  const updatePost = (id: string, changes: Partial<Post>) => {
    setPosts(prev => prev.map(post => (post.id === id ? { ...post, ...changes } : post)));
  };

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() || posting) return;
    setPosting(true);
    try {
      const res = await createPost(newPostContent);
      setPosts(prev => [res.data.post, ...prev]);
      setNewPostContent('');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      const res = await likePost(postId);
      updatePost(postId, res.data);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const toggleComment = (postId: string) => {
    setCommentText('');
    setCommentingOn(prev => (prev === postId ? null : postId));
  };

  const handleComment = async (e: FormEvent, postId: string) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await commentPost(postId, commentText);
      updatePost(postId, res.data.post);
      setCommentText('');
      setCommentingOn(null);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const handleConnectionChange = (userId: string, connectionStatus: ConnectionStatus) => {
    setUsers(prev => prev.map(u => (u._id === userId ? { ...u, connectionStatus } : u)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
      {/* Left Sidebar */}
      <aside className="lg:col-span-1 space-y-6">
        {currentProfile ? (
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl text-center">
            <img
              src={currentProfile.profileImage || profile1}
              alt={currentProfile.username}
              className="w-20 h-20 rounded-full mx-auto border-2 border-indigo-500/50 object-cover mb-4"
            />
            <h3 className="text-lg font-bold text-white mb-1">{currentProfile.username}</h3>
            <p className="text-xs text-slate-400 mb-4 truncate">{currentProfile.jobTitle || "No title"}</p>
            
            <div className="flex justify-around border-t border-slate-800/80 pt-4 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-slate-500">Connections</span>
                <span className="font-bold text-indigo-400">{currentProfile.connectionCount ?? 0}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 text-center text-slate-500">
            Loading profile...
          </div>
        )}

        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-3">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Quick Action</h4>
          <button type="button" onClick={() => postInputRef.current?.focus()} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 transition-all text-left">
            <Plus className="h-4 w-4 text-indigo-400" />
            <span>Create Post</span>
          </button>
          <Link to="/network" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 transition-all text-left no-underline">
            <Users className="h-4 w-4 text-indigo-400" />
            <span>Find Professionals</span>
          </Link>
          <Link to="/" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 transition-all text-left no-underline">
            <BookOpen className="h-4 w-4 text-indigo-400" />
            <span>Learn More</span>
          </Link>
        </div>
      </aside>

      {/* Center Feed */}
      <main className="lg:col-span-2 space-y-6">
        <form onSubmit={handleCreatePost} className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl flex items-center gap-4">
          <img
            src={currentProfile?.profileImage || profile1}
            alt="Your avatar"
            className="w-10 h-10 rounded-full object-cover border border-slate-700"
          />
          <input
            ref={postInputRef}
            type="text"
            placeholder="Share your thoughts with the community..."
            className="flex-1 min-w-0 bg-slate-950/50 border border-slate-805 hover:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
          />
          <button type="submit" disabled={posting || !newPostContent.trim()} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-5 py-2.5 font-medium text-sm transition-all shadow-md shadow-indigo-600/25 disabled:opacity-50">Post</button>
        </form>

        <div className="space-y-6">
          {posts.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-8">
              {loadingPosts ? 'Loading posts...' : 'No posts yet. Be the first to share something.'}
            </p>
          )}
          {posts.map(post => (
            <article key={post.id} className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center gap-4 mb-4">
                <img src={post.author.avatar || profile1} alt={post.author.name} className="w-11 h-11 rounded-full object-cover border border-slate-700" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-200 text-sm">{post.author.name}</h4>
                  <p className="text-xs text-slate-400 truncate">{[post.author.title, post.author.company].filter(Boolean).join(' at ')}</p>
                  <span className="text-[10px] text-slate-500 block mt-0.5">{timeAgo(post.createdAt)}</span>
                </div>
              </div>
              <div className="text-sm text-slate-300 leading-relaxed mb-4">
                <p className="whitespace-pre-wrap break-words">{post.content}</p>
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
                  onClick={() => handleLike(post.id)}>
                  <ThumbsUp className="h-4 w-4" />
                  {post.likedByUser ? 'Unlike' : 'Like'}
                </button>
                <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors" onClick={() => toggleComment(post.id)}>
                  <MessageSquare className="h-4 w-4" />
                  Comment
                </button>
              </div>
              {commentingOn === post.id && (
                <form onSubmit={(e) => handleComment(e, post.id)} className="flex gap-2 mt-4">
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
                    <strong className="text-indigo-400">{c.authorName}</strong>: {c.message}
                  </div>
                ))}
              </div>}
            </article>
          ))}
        </div>
      </main>

      {/* Right Sidebar */}
      <aside className="lg:col-span-1 space-y-6">
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            {searchTerm ? `Search Results for "${searchTerm}"` : 'Suggested Professionals'}
          </h4>
          <div className="space-y-4">
            {users.map(user => (
              <div key={user._id} className="flex flex-col items-start gap-2 py-3 border-b border-slate-800/80 last:border-b-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <img src={user.profileImage || profile1} alt={user.username} className="w-10 h-10 rounded-full object-cover border border-slate-700" />
                  <div className="min-w-0">
                    <h5 className="text-sm font-bold text-slate-200 truncate">{user.username}</h5>
                    <p className="text-xs text-slate-400 truncate">{user.jobTitle}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user.location}</p>
                  </div>
                </div>
                <ConnectButton user={user} onChange={handleConnectionChange} />
              </div>
            ))}
            {users.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-4">No suggestions found</p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
