import PostList from './PostList';

export default function MemberPosts({ userId }: { userId: string }) {
  return (
    <section className="space-y-6">
      <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Posts</h3>
      <PostList author={userId} emptyText="No posts yet." />
    </section>
  );
}
