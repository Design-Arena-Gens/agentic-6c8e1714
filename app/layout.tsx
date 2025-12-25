import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI YouTube Shorts Agent',
  description: 'Automated YouTube Shorts creation using AI - Zero watermarks, 100% free tools',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
