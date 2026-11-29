import type { Metadata } from 'next';
import { AdminUsersContent } from '@/features/users/components/AdminUsersContent';

export const metadata: Metadata = { title: 'Users' };

export default function AdminUsersPage() {
  return <AdminUsersContent />;
}
