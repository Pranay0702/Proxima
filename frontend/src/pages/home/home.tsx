import profile1 from '../../imgs/profile1.jpg';
import type { ConnectionStatus, Post, User1 } from '../../shared/interfaces/register.interface';
import { useEffect, useRef, useState } from 'react';
import { Plus, Users, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSearch } from '../../shared/context/SearchContext.tsx';
import { useLayout } from '../../shared/layouts/AuthLayout';
import { getUsers } from '../../shared/config/api';
import ConnectButton from '../../shared/components/ConnectButton';
import MemberLink from '../../shared/components/MemberLink';
import PostComposer from '../../shared/components/PostComposer';
import PostList from '../../shared/components/PostList';

export default function Home() {
  const { searchTerm } = useSearch();
  const { profile: currentProfile } = useLayout();
  const [users, setUsers] = useState<User1[]>([]);
  const [newPost, setNewPost] = useState<Post | null>(null);
  const postInputRef = useRef<HTMLTextAreaElement>(null);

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
            <h3 className="text-lg font-bold text-slate-50 mb-1">{currentProfile.username}</h3>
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
          <Link to="/about" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800/50 transition-all text-left no-underline">
            <BookOpen className="h-4 w-4 text-indigo-400" />
            <span>Learn More</span>
          </Link>
        </div>
      </aside>

      {/* Center Feed */}
      <main className="order-first lg:order-none lg:col-span-2 space-y-6">
        <PostComposer avatar={currentProfile?.profileImage} inputRef={postInputRef} onPosted={setNewPost} />
        <PostList newPost={newPost} emptyText="No posts yet. Be the first to share something." />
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
                    <h5 className="text-sm font-bold text-slate-200 truncate"><MemberLink id={user._id}>{user.username}</MemberLink></h5>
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
