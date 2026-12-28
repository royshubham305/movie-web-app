'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Lock, Menu, X } from 'lucide-react';
import SearchBar from './SearchBar';
import NotificationBell from './NotificationBell';
import { MENU, INDUSTRIES, QUICK } from './SideMenu';
const LINKS = [['Home','/'],['Movies','/movies'],['Box Office','/box-office'],['News','/news'],['Reviews','/reviews'],['OTT','/category/ott'],['YouTube','/youtube']];
export default function Navbar({ notifications = [] }) {
  const pathname = usePathname();
  const [open,setOpen]=useState(false);
  useEffect(()=>setOpen(false),[pathname]);
  const active=(href)=>href==='/'?pathname==='/':pathname.startsWith(href);
  return <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/95 backdrop-blur-md">
    <div className="mx-auto flex min-h-[76px] max-w-[1500px] items-center gap-4 px-4 py-2 md:px-8">
      <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="AB Reviews Box Office home">
        <span className="relative h-11 w-11 overflow-hidden border border-gold/50 bg-ink"><Image src="/ab-reviews-logo.png" alt="AB Reviews logo" fill sizes="44px" className="object-cover"/></span>
        <span><span className="block font-display text-lg leading-none text-ivory sm:text-xl">AB Reviews <span className="text-gold">Box Office</span></span><span className="mt-1 block text-xs font-semibold text-muted">@ABReviews</span></span>
      </Link>
      <a href="https://www.youtube.com/channel/UC3ku5JX-isEbC70j019iIgw" target="_blank" rel="noreferrer" className="hidden shrink-0 text-xs font-bold text-gold hover:text-amber-200 xl:block">YouTube channel</a>
      <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary">
        {LINKS.map(([label,href])=><Link key={label} href={href} aria-current={active(href)?'page':undefined} className={`text-sm font-semibold hover:text-ivory ${active(href)?'text-gold':'text-muted'}`}>{label}</Link>)}
      </nav>
      <div className="ml-auto hidden w-56 md:block lg:w-72"><SearchBar/></div>
      <NotificationBell items={notifications}/>
      <Link href="/admin/dashboard" aria-label="Open Admin Desk login" title="Admin Desk" className="grid h-11 w-11 shrink-0 place-items-center border border-gold/40 text-gold hover:bg-gold hover:text-ink"><Lock size={18}/></Link>
      <button type="button" onClick={()=>setOpen(!open)} aria-label={open?'Close menu':'Open menu'} aria-expanded={open} className="grid h-11 w-11 shrink-0 place-items-center border border-white/10 text-ivory xl:hidden">{open?<X size={20}/>:<Menu size={20}/>}</button>
    </div>
    {open && <div className="max-h-[80vh] overflow-y-auto border-t border-white/10 bg-ink px-4 py-5 xl:hidden">
      <div className="mb-5 md:hidden"><SearchBar/></div>
      <nav className="grid grid-cols-2 gap-2" aria-label="Mobile primary">{LINKS.map(([label,href])=><Link key={label} href={href} className="border border-white/10 px-3 py-3 text-sm font-semibold text-ivory">{label}</Link>)}</nav>
      {[['Menu',MENU],['Industries',INDUSTRIES],['Quick Actions',QUICK]].map(([title,links])=><div key={title} className="mt-6"><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold">{title}</p><div className="grid grid-cols-2 gap-2">{links.map(([label,href])=><Link key={label} href={href} className="border border-white/10 px-3 py-2.5 text-sm text-muted">{label}</Link>)}</div></div>)}
      <a href="https://www.youtube.com/channel/UC3ku5JX-isEbC70j019iIgw" target="_blank" rel="noreferrer" className="mt-6 block text-sm font-bold text-gold">@ABReviews on YouTube</a>
    </div>}
  </header>;
}
