'use client';
import { useMemo, useState } from 'react';
export default function MovieSearchSelect({ movies = [], value, onChange, label = 'Choose film' }) {
  const [query,setQuery]=useState('');
  const filtered=useMemo(()=>movies.filter((m)=>m.title.toLowerCase().includes(query.trim().toLowerCase())).slice(0,80),[movies,query]);
  return <div className="space-y-2"><label className="block text-xs font-bold uppercase tracking-[0.14em] text-gold">{label}</label>
    <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search movie name" className="h-11 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none placeholder:text-white/40 focus:border-gold/70"/>
    <select value={value || ''} onChange={(e)=>onChange(e.target.value)} className="h-11 w-full border border-white/15 bg-raised px-3 text-sm text-ivory outline-none focus:border-gold/70">
      <option value="">Select film</option>{filtered.map((movie)=><option key={movie.id} value={movie.id}>{movie.title}{movie.release_date?` (${String(movie.release_date).slice(0,4)})`:''}</option>)}
    </select><p className="text-xs text-muted">{filtered.length} imported films shown. New TMDB imports appear here directly.</p></div>;
}
