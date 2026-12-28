'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Bell, X } from 'lucide-react';
export default function NotificationBell({ items = [] }) {
  const [open,setOpen]=useState(false);
  return <div className="relative">
    <button type="button" onClick={()=>setOpen(!open)} aria-label="Notifications" aria-expanded={open} className="relative grid h-11 w-11 place-items-center border border-white/10 text-ivory hover:border-gold/60 hover:text-gold">
      <Bell size={19}/>{items.length>0 && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{Math.min(items.length,9)}</span>}
    </button>
    {open && <div className="absolute right-0 top-14 z-50 w-[min(92vw,380px)] border border-gold/30 bg-raised p-4 shadow-2xl shadow-black/60">
      <div className="mb-3 flex items-center justify-between"><h2 className="text-lg text-ivory">Notifications</h2><button type="button" onClick={()=>setOpen(false)} aria-label="Close notifications" className="text-muted hover:text-ivory"><X size={18}/></button></div>
      <p className="mb-3 text-xs text-muted">Latest box office updates and news. The red number shows how many new updates are listed here.</p>
      {items.length ? <div className="space-y-2">{items.map((item)=><Link key={item.id} href={item.href} onClick={()=>setOpen(false)} className="block border border-white/10 p-3 hover:border-gold/50"><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{item.type}</span><span className="mt-1 block text-sm font-semibold text-ivory">{item.title}</span><span className="mt-1 block text-xs text-muted">{item.detail}</span></Link>)}</div> : <p className="border border-white/10 p-4 text-sm text-muted">No new box office or news updates yet.</p>}
    </div>}
  </div>;
}
