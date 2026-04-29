import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Movie Info App',
  description: 'Powered by TMDB and Supabase',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-screen container mx-auto px-4 py-4 md:py-8">
          {children}
        </main>
        <footer className="bg-slate-900 text-slate-400 text-center py-6 mt-12">
          <p className="mb-2">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
          <a href="/login" className="text-xs text-slate-600 hover:text-slate-400">Admin Login</a>
        </footer>
      </body>
    </html>
  );
}
