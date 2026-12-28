'use client';
import { useMemo, useState } from 'react';
import MovieSearchSelect from './MovieSearchSelect';
import BoxOfficeChart from './BoxOfficeChart';
import { boxOfficeTotalCrore, formatCroreValue } from '@/lib/movie-utils.mjs';
function Side({ title, movie }) {
  const total=boxOfficeTotalCrore(movie?.box_office_data);
  return <section className="border border-white/10 bg-raised/40 p-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">{title}</p><h2 className="mt-2 text-2xl text-ivory">{movie?.title || 'Select film'}</h2><p className="numeric mt-3 font-display text-4xl text-gold">{formatCroreValue(total)}</p><p className="mt-2 text-sm text-muted">{movie?.release_date || 'Release date not available'} · {movie?.industry || 'Industry not available'}</p>{movie&&<div className="mt-5"><BoxOfficeChart data={movie.box_office_data} source={movie.box_office_source} label={movie.box_office_label || 'Estimate'}/></div>}</section>;
}
export default function ClashClient({ movies = [] }) {
  const withData=movies.filter((m)=>m.box_office_data?.length);
  const [a,setA]=useState(withData[0]?.id || movies[0]?.id || '');
  const [b,setB]=useState(withData[1]?.id || movies[1]?.id || '');
  const first=useMemo(()=>movies.find((m)=>String(m.id)===String(a)),[movies,a]);
  const second=useMemo(()=>movies.find((m)=>String(m.id)===String(b)),[movies,b]);
  const totalA=boxOfficeTotalCrore(first?.box_office_data); const totalB=boxOfficeTotalCrore(second?.box_office_data);
  const winner=totalA!=null&&totalB!=null?(totalA===totalB?'Both films are equal on published sourced rows.':`${totalA>totalB?first.title:second.title} leads by ${formatCroreValue(Math.abs(totalA-totalB))} on published sourced rows.`):'Winner is not available until both films have sourced collection rows.';
  return <div className="space-y-8"><div className="grid gap-6 md:grid-cols-2"><MovieSearchSelect movies={movies} value={a} onChange={setA} label="First film search"/><MovieSearchSelect movies={movies} value={b} onChange={setB} label="Second film search"/></div><p className="border border-gold/30 bg-gold/10 p-4 font-semibold text-gold">{winner}</p><div className="grid gap-6 lg:grid-cols-2"><Side title="Film one" movie={first}/><Side title="Film two" movie={second}/></div></div>;
}
