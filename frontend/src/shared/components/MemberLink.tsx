import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface MemberLinkProps {
  id: string | null;
  className?: string;
  children: ReactNode;
}

// Links to a member's profile. Deleted members have no id, so they stay plain text.
export default function MemberLink({ id, className = '', children }: MemberLinkProps) {
  if (!id) return <span className={className}>{children}</span>;
  return <Link to={`/users/${id}`} className={`${className} hover:underline`}>{children}</Link>;
}
