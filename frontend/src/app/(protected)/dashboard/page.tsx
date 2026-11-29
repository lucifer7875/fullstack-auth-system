import type { Metadata } from 'next';
import { DashboardContent } from '@/features/users/components/DashboardContent';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return <DashboardContent />;
}
