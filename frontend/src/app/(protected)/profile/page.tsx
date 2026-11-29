import type { Metadata } from 'next';
import { ProfileContent } from '@/features/users/components/ProfileContent';

export const metadata: Metadata = { title: 'Profile' };

export default function ProfilePage() {
  return <ProfileContent />;
}
