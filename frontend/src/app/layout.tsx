import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AdsPortal - Multi-Platform Ads Manager',
  description: 'Manage Meta, Google Ads & TikTok ad campaigns from one unified dashboard.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900 min-h-screen">{children}</body>
    </html>
  );
}
