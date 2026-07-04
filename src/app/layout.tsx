import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Sidebar } from '@/components/layout/sidebar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BizView Analytics · Dashboard',
  description:
    'Plataforma de Business Intelligence para PYMEs de e-commerce en República Dominicana.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        <Sidebar />
        <div className="md:pl-60">
          {children}
        </div>
      </body>
    </html>
  );
}