import { useEffect, useState } from 'react';
import { errorMessage, getPosts } from '../config/api';
import type { Post } from '../interfaces/register.interface';
import PostCard from './PostCard';

export default function MemberPosts({ userId }: { userId: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [message, setMessage] = useState('Loading posts...');

  useEffect(() => {
    let current = true;
    getPosts(userId)
      .then(res => {
        if (!current) return;
        setPosts(res.data.posts);
        setMessage('No posts yet.');
      })
      .catch(error => current && setMessage(errorMessage(error)));
    return () => {
      current = false;
    };
  }, [userId]);

  const updatePost = (updated: Post) => {
    setPosts(prev => prev.map(post => (post.id === updated.id ? updated : post)));
  };

  return (
    <section className="space-y-6">
      <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Posts</h3>
      {posts.length === 0 && <p className="text-xs text-slate-500">{message}</p>}
      {posts.map(post => (
        <PostCard key={post.id} post={post} onChange={updatePost} />
      ))}
    </section>
  );
}
