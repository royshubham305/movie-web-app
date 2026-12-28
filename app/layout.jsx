import { Manrope, DM_Serif_Display } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import SideMenu from '@/components/SideMenu';
import WelcomeTicker from '@/components/WelcomeTicker';
import ViewerRefresh from '@/components/ViewerRefresh';
import Link from 'next/link';
import { getWelcomeMessage, getNotifications } from '@/app/actions/final';
const manrope = Manrope({ subsets:['latin'], variable:'--font-manrope', display:'swap' });
const dmSerif = DM_Serif_Display({ subsets:['latin'], variable:'--font-display', weight:'400', display:'swap' });
export const metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title:{ default:'AB Reviews Box Office', template:'%s · AB Reviews Box Office' },
  description:'AB Reviews Box Office. Movie details, sourced box office collections, day wise graphs, news, reviews and latest AB Reviews YouTube videos.',
};
export default async function RootLayout({ children }) {
  const [welcome, notifications] = await Promise.all([getWelcomeMessage(), getNotifications()]);
  return <html lang="en"><body className={`${manrope.variable} ${dmSerif.variable} font-sans antialiased`}>
    <ViewerRefresh/>
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink">Skip to content</a>
    <Navbar notifications={notifications}/>
    <WelcomeTicker message={welcome.message} visible={welcome.visible}/>
    <div className="mx-auto grid w-full max-w-[1500px] gap-8 px-4 py-8 md:px-8 md:py-10 lg:grid-cols-[230px_minmax(0,1fr)]">
      <SideMenu/>
      <main id="main" className="min-w-0">{children}</main>
    </div>
    <footer className="mt-16 border-t border-white/10 bg-black/30">
      <div className="mx-auto grid max-w-[1500px] gap-8 px-4 py-10 md:grid-cols-3 md:px-8">
        <div><p className="font-display text-2xl text-ivory">AB Reviews Box Office</p><a href="https://www.youtube.com/channel/UC3ku5JX-isEbC70j019iIgw" target="_blank" rel="noreferrer" className="mt-2 inline-block font-bold text-gold">@ABReviews</a><p className="mt-3 text-sm leading-relaxed text-muted">Cinema. Collections. Credibility. Every figure carries source, date and Estimate or Official label.</p></div>
        <div className="text-sm leading-7 text-muted"><p className="font-bold text-ivory">Team</p><p>Founder: Shivam Yadav (Bholu)</p><p>Co Founder: Shubham</p><p>Manager: Vivek Kumar Yadav</p></div>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Footer"><Link href="/box-office" className="link-quiet">Box Tracker</Link><Link href="/day-wise" className="link-quiet">Day Wise Collection</Link><Link href="/clash" className="link-quiet">Clash Comparator</Link><Link href="/reviews" className="link-quiet">Reviews and Articles</Link><Link href="/youtube" className="link-quiet">YouTube Videos</Link><Link href="/admin/dashboard" className="link-quiet">Admin Desk</Link><span className="mt-3 text-xs text-white/45">This product uses the TMDB API but is not endorsed or certified by TMDB.</span></nav>
      </div>
    </footer>
  </body></html>;
}
