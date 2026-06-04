import profile1 from '../../imgs/profile1.jpg';
import axios from "axios";
import type { User1, Notification, Post } from "../../shared/interfaces/register.interface";
import { useEffect, useState } from "react";
import {
  Compass,
  Search,
  House,
  Bell,
  User,
  Plus,
  Users,
  BookOpen,
  X,
  MoreHorizontal,
  ThumbsUp,
  MessageSquare,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useSearch } from '../../shared/context/SearchContext.tsx';

export default function Home() {
  const [users, setUsers] = useState<User1[]>([]);
  const { searchTerm } = useSearch();
  const [currentProfile, setCurrentProfile] = useState<User1 | null>(null);
  const [currentUser, setCurrentUser] = useState<User1 | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    if (parsedUser) {
      setCurrentUser(parsedUser);
    }
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await axios.get('http://localhost:3000/api/users/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCurrentProfile(res.data.user);
    } catch (e) {
      console.error("Error fetching current user:", e);
    }
  };

  const fetchUsers = async (search: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/api/users/list', {
        headers: { Authorization: `Bearer ${token}` },
        params: { search }
      });

      const allUsers: User1[] = res.data.users;
      const currentUser = localStorage.getItem("currentUser") ? JSON.parse(localStorage.getItem("currentUser") as string) : null;

      const others = currentUser
        ? allUsers.filter((u) => String(u._id) !== String(currentUser._id))
        : allUsers;

      const shuffled = [...others].sort(() => 0.5 - Math.random());
      const suggested = shuffled.slice(0, 3);

      setUsers(suggested);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchPosts = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await axios.get('http://localhost:3000/api/posts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts(res.data.posts);
    } catch (error) {
      console.error("error fetching posts:", error);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:3000/api/posts',
        { content: newPostContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      //UI updates
      setPosts(prev => [res.data.post, ...prev]);
      setNewPostContent('');
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await axios.post(
        `http://localhost:3000/api/posts/${postId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPosts(prev =>
        prev.map(post =>
          post.id === postId ? { ...post, likes: res.data.likes, likedByUser: !post.likedByUser } : post
        )
      );
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  const handleComment = async (postId: string) => {
    const commentText = prompt('Enter your comment:');
    if (!commentText) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await axios.post(
        `http://localhost:3000/api/posts/${postId}/comment`,
        { message: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPosts(prev =>
        prev.map(post =>
          post.id === postId ? { ...post, comments: res.data.comments } : post
        )
      );
    } catch (err) {
      console.error('Error commenting on post:', err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchCurrentUser();
      fetchUsers(searchTerm);
      fetchPosts();
    }
  }, [searchTerm, currentUser]);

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
                <span className="text-slate-500">Profile views</span>
                <span className="font-bold text-indigo-400">{currentProfile.profileViews ?? 0}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-slate-500">Connections</span>
                <span className="font-bold text-indigo-400">{currentProfile.connections?.length ?? 0}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 text-center text-slate-500">
            No Profile found
          </div>
        )}

        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-3">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Quick Action</h4>
          <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 transition-all text-left">
            <Plus className="h-4 w-4 text-indigo-400" />
            <span>Create Post</span>
          </button>
          <Link to="/network" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 transition-all text-left no-underline">
            <Users className="h-4 w-4 text-indigo-400" />
            <span>Find Professionals</span>
          </Link>
          <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 transition-all text-left">
            <BookOpen className="h-4 w-4 text-indigo-400" />
            <span>Learn More</span>
          </button>
        </div>
      </aside>

      {/* Center Feed */}
      <main className="lg:col-span-2 space-y-6">
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl flex items-center gap-4">
          <img
            src={profile1}
            alt="Your avatar"
            className="w-10 h-10 rounded-full object-cover border border-slate-700"
          />
          <input
            type="text"
            placeholder="Share your thoughts with the community..."
            className="flex-1 bg-slate-950/50 border border-slate-805 hover:border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
          />
          <button className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-5 py-2.5 font-medium text-sm transition-all shadow-md shadow-indigo-600/25" onClick={handleCreatePost}>Post</button>
        </div>

        <div className="space-y-6">
          {posts.map(post => (
            <article key={post.id} className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center gap-4 mb-4">
                <img src={post.author.avatar || profile1} alt={post.author.name} className="w-11 h-11 rounded-full object-cover border border-slate-700" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-200 text-sm hover:underline cursor-pointer">{post.author.name}</h4>
                  <p className="text-xs text-slate-400 truncate">{post.author.title} at {post.author.company}</p>
                  <span className="text-[10px] text-slate-500 block mt-0.5">{post.timeAgo} ago</span>
                </div>
                <button className="text-slate-500 hover:text-slate-300 transition-colors">
                  <MoreHorizontal />
                </button>
              </div>
              <div className="text-sm text-slate-300 leading-relaxed mb-4">
                <p>{post.content}</p>
                {post.image && (
                  <img src={post.image} alt="post content" className="w-full rounded-xl mt-3 object-cover max-h-96" />
                )}
              </div>
              <div className="flex justify-between text-xs text-slate-500 border-b border-slate-850/80 pb-3 mb-3">
                <span>{post.likes} likes</span>
                <span>{post.comments} comments</span>
              </div>
              <div className="flex items-center gap-6 text-xs font-semibold">
                <button className={`flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors ${post.likedByUser ? 'text-indigo-400' : ''}`}
                  onClick={() => handleLike(post.id)}>
                  <ThumbsUp className="h-4 w-4" />
                  {post.likedByUser ? 'Unlike' : 'Like'}
                </button>
                <button className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors" onClick={() => handleComment(post.id)}>
                  <MessageSquare className="h-4 w-4" />
                  Comment
                </button>
              </div>
              <div className="space-y-2 mt-4 border-t border-slate-850/60 pt-4">
                {post.commentsList?.map(c => (
                  <div key={c.id} className="text-xs bg-slate-950/40 border border-slate-850/50 rounded-xl p-3 text-slate-300 leading-relaxed">
                    <strong className="text-indigo-400">{c.authorName}</strong>: {c.message}
                  </div>
                ))}
              </div>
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
                <button className="w-full mt-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg transition-all">Connect</button>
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
