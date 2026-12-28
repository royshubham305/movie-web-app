import { Manrope, DM_Serif_Display } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
const dmSerif = DM_Serif_Display({ subsets: ['latin'], variable: '--font-display', weight: '400', display: 'swap' });

export const metadata = {
  title: {
    default: 'AB Reviews — Find your next favourite film',
    template: '%s · AB Reviews',
  },
  description: 'A considered guide to what is worth watching — new releases, box office, and the stories behind the screen.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${dmSerif.variable} font-sans antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="mx-auto w-full max-w-[1440px] px-4 py-8 md:px-8 md:py-12">
          {children}
        </main>
        <footer className="mt-20 border-t border-white/10">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-10 md:flex-row md:items-end md:justify-between md:px-8">
            <div>
              <p className="font-display text-2xl text-ivory">AB Reviews</p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                A considered guide to what is worth watching — new releases, box office, and the stories behind the screen.
              </p>
            </div>
            <div className="flex flex-col gap-3 text-sm md:items-end">
              <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
                <Link href="/news" className="link-quiet">News</Link>
                <Link href="/box-office" className="link-quiet">Box office</Link>
                <Link href="/category/hollywood" className="link-quiet">Hollywood</Link>
                <Link href="/category/bollywood" className="link-quiet">Bollywood</Link>
              </nav>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/55">
                <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
                <Link href="/login" className="underline-offset-4 hover:text-muted hover:underline">Admin</Link>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
