import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import cover1 from '../../imgs/cover1.png';
import profile1 from '../../imgs/profile1.jpg';
import { errorMessage, getUserById } from '../../shared/config/api';
import ConnectButton from '../../shared/components/ConnectButton';
import MemberPosts from '../../shared/components/MemberPosts';
import ProfileDetails from '../../shared/components/ProfileDetails';
import type { ConnectionStatus, User1 } from '../../shared/interfaces/register.interface';
import { useLayout } from '../../shared/layouts/AuthLayout';

export default function Member() {
  const { id = '' } = useParams();
  const { profile } = useLayout();
  if (profile?._id === id) return <Navigate to="/profile" replace />;
  // The key gives every member a fresh page, so nothing carries over from the last one.
  return <MemberProfile key={id} id={id} />;
}

function MemberProfile({ id }: { id: string }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User1 | null>(null);
  const [message, setMessage] = useState('Loading...');

  useEffect(() => {
    let current = true;
    getUserById(id)
      .then(res => current && setUser(res.data.user))
      .catch(error => {
        if (!current) return;
        const missing = isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0);
        setMessage(missing ? 'Member not found' : errorMessage(error));
      });
    return () => {
      current = false;
    };
  }, [id]);

  const handleConnectionChange = (_id: string, connectionStatus: ConnectionStatus) => {
    setUser(prev => {
      if (!prev) return prev;
      const change = Number(connectionStatus === 'connected') - Number(prev.connectionStatus === 'connected');
      return { ...prev, connectionStatus, connectionCount: (prev.connectionCount ?? 0) + change };
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        <span>Back</span>
      </button>
      {!user ? (
        <p className="text-center py-12 text-slate-400">{message}</p>
      ) : (
        <>
          <div className="h-48 md:h-64 rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-900/40">
            <img src={user.coverImage || cover1} alt="Cover" className="w-full h-full object-cover" />
          </div>
          <div className="relative px-8 -mt-16 md:-mt-20 flex flex-wrap items-end justify-between gap-4">
            <img src={user.profileImage || profile1} alt={user.username} className="w-32 h-32 md:w-36 md:h-36 rounded-full object-cover border-4 border-[#070913] bg-slate-950 shadow-xl" />
            <div className="w-56 space-y-2">
              {user.connectionStatus === 'connected' && (
                <Link to={`/messages/${user._id}`} className="flex items-center justify-center gap-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-2 rounded-xl transition-all">
                  <MessageCircle className="h-4 w-4" /> Message
                </Link>
              )}
              <ConnectButton user={user} onChange={handleConnectionChange} />
            </div>
          </div>
          <ProfileDetails user={user} />
          <MemberPosts userId={user._id} />
        </>
      )}
    </div>
  );
}
