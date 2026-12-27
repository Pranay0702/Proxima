import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import profile1 from '../../imgs/profile1.jpg';
import { errorMessage, getMessages, markMessagesRead, sendMessage } from '../../shared/config/api';
import type { Conversation, Message } from '../../shared/interfaces/register.interface';
import { socket, useSocketEvent } from '../../shared/realtime/socket';

const timeOf = (date: string) => new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const dayOf = (date: string) => new Date(date).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });

// Adds messages without repeats and keeps them oldest first.
const merge = (current: Message[], added: Message[]) => {
  const byId = new Map([...current, ...added].map(m => [m.id, m]));
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
};

export default function Chat({ conversation, me }: { conversation: Conversation; me: string }) {
  const { user, canMessage, online } = conversation;
  const [messages, setMessages] = useState<Message[]>([]);
  const [olderCursor, setOlderCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const typingTimer = useRef<number>(undefined);
  const lastTypingSent = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const keepFromBottom = useRef<number | null>(null);

  const markRead = useCallback(() => {
    if (document.visibilityState !== 'visible') return;
    markMessagesRead(user.id).catch(e => console.error('Could not mark messages as read:', e));
  }, [user.id]);

  const loadLatest = useCallback(async () => {
    try {
      const { data } = await getMessages(user.id);
      setMessages(prev => merge(prev, data.messages));
      setOlderCursor(prev => prev ?? data.nextCursor);
      markRead();
    } catch (e) {
      toast.error(errorMessage(e), { toastId: 'chat' });
    } finally {
      setLoading(false);
    }
  }, [user.id, markRead]);

  useEffect(() => {
    loadLatest();
    document.addEventListener('visibilitychange', markRead);
    return () => {
      document.removeEventListener('visibilitychange', markRead);
      clearTimeout(typingTimer.current);
    };
  }, [loadLatest, markRead]);

  useSocketEvent('connect', loadLatest);
  useSocketEvent('message', (m: Message) => {
    if (m.from !== user.id && m.to !== user.id) return;
    setMessages(prev => merge(prev, [m]));
    if (m.from === user.id) {
      setTyping(false);
      markRead();
    }
  });
  useSocketEvent('read', ({ by, readAt }: { by: string; readAt: string }) => {
    if (by !== user.id) return;
    setMessages(prev => prev.map(m => (m.from === me && !m.readAt ? { ...m, readAt } : m)));
  });
  useSocketEvent('typing', ({ userId }: { userId: string }) => {
    if (userId !== user.id) return;
    setTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => setTyping(false), 3000);
  });

  // Stay at the newest message, except after loading older ones, where the view must not jump.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    list.scrollTop = list.scrollHeight - (keepFromBottom.current ?? 0);
    keepFromBottom.current = null;
  }, [messages, typing]);

  const loadOlder = async () => {
    try {
      const { data } = await getMessages(user.id, olderCursor);
      const list = listRef.current;
      if (list) keepFromBottom.current = list.scrollHeight - list.scrollTop;
      setMessages(prev => merge(prev, data.messages));
      setOlderCursor(data.nextCursor);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const handleType = (value: string) => {
    setText(value);
    if (value && Date.now() - lastTypingSent.current > 1500) {
      lastTypingSent.current = Date.now();
      socket.emit('typing', user.id);
    }
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const { data } = await sendMessage(user.id, text);
      setMessages(prev => merge(prev, [data.message]));
      setText('');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSending(false);
    }
  };

  const lastMine = messages.findLast(m => m.from === me);

  return (
    <>
      <header className="flex items-center gap-3 px-5 py-3 border-b border-slate-800/80">
        <Link to="/messages" aria-label="Back to conversations" className="md:hidden text-slate-400"><ArrowLeft className="h-5 w-5" /></Link>
        <img src={user.avatar || profile1} alt="" className="w-9 h-9 rounded-full object-cover" />
        <div className="min-w-0">
          <Link to={`/users/${user.id}`} className="text-sm font-bold text-slate-100 hover:underline">{user.name}</Link>
          <p className="text-xs text-slate-500 truncate">{typing ? 'Typing...' : online ? 'Online' : user.title}</p>
        </div>
      </header>

      <div ref={listRef} role="log" aria-label={`Conversation with ${user.name}`} className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-2">
        {olderCursor && (
          <button type="button" onClick={loadOlder} className="block mx-auto text-xs font-semibold text-indigo-400 hover:underline">Load older messages</button>
        )}
        {messages.length === 0 && <p className="text-center text-sm text-slate-500 py-10">{loading ? 'Loading...' : `Say hello to ${user.name}`}</p>}
        {messages.map((m, i) => {
          const mine = m.from === me;
          const newDay = i === 0 || dayOf(messages[i - 1].createdAt) !== dayOf(m.createdAt);
          return (
            <div key={m.id}>
              {newDay && <p className="text-center text-[11px] text-slate-500 py-3">{dayOf(m.createdAt)}</p>}
              <div className={`flex ${mine ? 'justify-end' : ''}`}>
                <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap break-words ${mine ? 'bg-indigo-600 text-white rounded-br-md' : 'bg-slate-800 text-slate-200 rounded-bl-md'}`}>
                  {m.text}
                  <span className={`block text-[10px] mt-0.5 ${mine ? 'text-white/70 text-right' : 'text-slate-500'}`}>
                    {timeOf(m.createdAt)}{m === lastMine && m.readAt && ' · Seen'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {canMessage ? (
        <form onSubmit={handleSend} className="flex gap-2 p-4 border-t border-slate-800/80">
          <input
            aria-label="Message"
            placeholder="Write a message..."
            maxLength={2000}
            value={text}
            onChange={(e) => handleType(e.target.value)}
            className="flex-1 min-w-0 bg-slate-950/50 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none"
          />
          <button type="submit" aria-label="Send message" disabled={!text.trim() || sending} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-4 disabled:opacity-50">
            <Send className="h-4 w-4" />
          </button>
        </form>
      ) : (
        <p className="p-4 text-center text-xs text-slate-500 border-t border-slate-800/80">You are no longer connected, so you cannot send new messages.</p>
      )}
    </>
  );
}
