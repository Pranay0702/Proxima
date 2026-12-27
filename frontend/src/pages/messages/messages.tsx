import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import profile1 from '../../imgs/profile1.jpg';
import { errorMessage, getConversations } from '../../shared/config/api';
import type { Conversation, Message } from '../../shared/interfaces/register.interface';
import { useLayout } from '../../shared/layouts/AuthLayout';
import { useSocketEvent } from '../../shared/realtime/socket';
import { timeAgo } from '../../shared/utils/timeAgo';
import Chat from './chat';

export default function Messages() {
  const { id } = useParams();
  const { profile } = useLayout();
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    getConversations()
      .then(res => {
        setConversations(res.data.conversations);
        setError('');
      })
      .catch(e => setError(errorMessage(e)));
  }, []);

  useEffect(load, [load]);
  useSocketEvent('connect', load);
  useSocketEvent<Message>('message', load);
  useSocketEvent('unread', load);
  useSocketEvent('presence', ({ userId, online }: { userId: string; online: boolean }) => {
    setConversations(prev => prev?.map(c => (c.user.id === userId ? { ...c, online } : c)) ?? prev);
  });

  const selected = conversations?.find(c => c.user.id === id);

  return (
    <div className="grid md:grid-cols-[20rem_1fr] gap-4 h-[calc(100dvh-10.5rem)] md:h-[calc(100dvh-7rem)]">
      <aside className={`${id ? 'hidden md:block' : ''} bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-y-auto`}>
        <h1 className="px-5 py-4 text-lg font-bold text-slate-50 border-b border-slate-800/80">Messages</h1>
        {error && <p className="p-5 text-sm text-slate-500">{error}</p>}
        {!error && !conversations && <p className="p-5 text-sm text-slate-500">Loading...</p>}
        {conversations?.length === 0 && (
          <p className="p-5 text-sm text-slate-500">
            Connect with someone to start a conversation. <Link to="/network" className="text-indigo-400 hover:underline">Find people</Link>
          </p>
        )}
        <ul>
          {conversations?.map(({ user, lastMessage, unread, online }) => (
            <li key={user.id}>
              <Link to={`/messages/${user.id}`} aria-current={user.id === id ? 'page' : undefined} className={`flex items-center gap-3 px-5 py-3 transition-colors ${user.id === id ? 'bg-indigo-600/10' : 'hover:bg-slate-800/40'}`}>
                <span className="relative shrink-0">
                  <img src={user.avatar || profile1} alt="" className="w-10 h-10 rounded-full object-cover" />
                  {online && <span title="Online" className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-slate-900" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-200 truncate">{user.name}</span>
                    {lastMessage && <span className="text-[10px] text-slate-500 shrink-0">{timeAgo(lastMessage.createdAt)}</span>}
                  </span>
                  <span className={`block text-xs truncate ${unread ? 'text-slate-200 font-semibold' : 'text-slate-500'}`}>
                    {lastMessage ? `${lastMessage.from === profile?._id ? 'You: ' : ''}${lastMessage.text}` : 'Say hello'}
                  </span>
                </span>
                {unread > 0 && <span className="h-5 min-w-5 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">{unread}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <section className={`${id ? '' : 'hidden md:flex'} min-h-0 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex flex-col overflow-hidden`}>
        {selected && profile ? (
          <Chat key={selected.user.id} conversation={selected} me={profile._id} />
        ) : (
          <p className="m-auto p-6 text-sm text-slate-500 text-center">
            {id && conversations ? 'You can message people once you are connected with them.' : 'Choose a conversation'}
          </p>
        )}
      </section>
    </div>
  );
}
