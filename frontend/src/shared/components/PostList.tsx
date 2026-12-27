import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage, getPosts } from '../config/api';
import type { Post } from '../interfaces/register.interface';
import PostCard from './PostCard';

interface PostListProps {
  author?: string;
  newPost?: Post | null; // a post just written on this page, shown first
  emptyText: string;
}

// Loads posts page by page as the reader scrolls down.
export default function PostList({ author, newPost, emptyText }: PostListProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<'loading' | 'idle' | 'done'>('idle');
  const [error, setError] = useState('');
  const cursor = useRef<string | null>(null);
  const busy = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus('loading');
    setError('');
    try {
      const { data } = await getPosts({ author, cursor: cursor.current });
      cursor.current = data.nextCursor;
      setPosts(prev => [...prev, ...data.posts.filter(post => !prev.some(p => p.id === post.id))]);
      setStatus(data.nextCursor ? 'idle' : 'done');
    } catch (e) {
      setError(errorMessage(e));
      setStatus('done');
    } finally {
      busy.current = false;
    }
  }, [author]);

  useEffect(() => {
    if (newPost) setPosts(prev => [newPost, ...prev.filter(post => post.id !== newPost.id)]);
  }, [newPost]);

  // Watches the end of the list. Re-created after each page, so a page too short to fill the screen loads the next.
  useEffect(() => {
    if (status !== 'idle' || !endRef.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), { rootMargin: '400px' });
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, [status, loadMore]);

  return (
    <div className="space-y-6">
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          onChange={updated => setPosts(prev => prev.map(p => (p.id === updated.id ? updated : p)))}
          onDelete={() => setPosts(prev => prev.filter(p => p.id !== post.id))}
        />
      ))}
      <div ref={endRef} className="text-sm text-slate-500 text-center">
        {status === 'loading' && 'Loading posts...'}
        {status === 'done' && !error && posts.length === 0 && emptyText}
        {error && (
          <p>
            {error}{' '}
            <button type="button" onClick={loadMore} className="font-semibold text-indigo-400 hover:underline">Try again</button>
          </p>
        )}
      </div>
    </div>
  );
}
