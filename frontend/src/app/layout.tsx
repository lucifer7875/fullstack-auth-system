import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Backdrop } from '@/components/ui/Backdrop';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Auth System', template: '%s · Auth System' },
  description: 'Full stack user authentication system',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans text-slate-700 antialiased">
        <Backdrop />
        {children}
      </body>
    </html>
  );
}
