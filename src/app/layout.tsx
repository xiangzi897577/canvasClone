import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '01Canvas',
  description: '01Agent Canvas clone',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
