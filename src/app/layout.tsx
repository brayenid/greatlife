import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Chronicle of Power & Life — Grand Life Simulation',
  description:
    'Game simulasi kehidupan berbasis web yang memadukan drama keputusan personal ala BitLife dengan simulasi ekonomi, hukum, parlemen, dan kekuasaan ala Victoria 3.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${inter.variable} h-full antialiased`}>
      <body className={`${inter.className} h-full`}>{children}</body>
    </html>
  );
}
