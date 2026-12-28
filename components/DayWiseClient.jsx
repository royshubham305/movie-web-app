'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import MovieSearchSelect from './MovieSearchSelect';
import BoxOfficeChart from './BoxOfficeChart';
import { boxOfficeTotalCrore, formatCroreValue, formatDate } from '@/lib/movie-utils.mjs';
export default function DayWiseClient({ movies = [] }) {
  const [id,setId]=useState(movies.find((m)=>m.box_office_data?.length)?.id || movies[0]?.id || '');
  const movie=useMemo(()=>movies.find((m)=>String(m.id)===String(id)),[movies,id]);
  return <div className="space-y-8"><div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]"><MovieSearchSelect movies={movies} value={id} onChange={setId} label="Search imported film"/>
    <div className="border border-white/10 bg-raised/40 p-5">{movie?<><h2 className="text-2xl text-ivory">{movie.tmdb_id?<Link href={`/movie/${movie.tmdb_id}`} className="hover:text-gold">{movie.title}</Link>:movie.title}</h2><p className="numeric mt-3 font-display text-4xl text-gold">{formatCroreValue(boxOfficeTotalCrore(movie.box_office_data))}</p><p className="mt-3 text-sm text-muted">Source: {movie.box_office_source || movie.box_office_data?.find((r)=>r.source)?.source || 'Source not recorded'} · {movie.box_office_label || 'Estimate'} · Updated {formatDate(movie.updated_at || movie.created_at) || 'Not available'}</p>{movie.ott_note&&<p className="mt-3 text-sm text-gold">{movie.ott_note}</p>}</>:<p className="text-muted">Import films from Admin Desk to fill Day Wise Collection.</p>}</div></div>
    {movie&&<BoxOfficeChart data={movie.box_office_data} source={movie.box_office_source} label={movie.box_office_label || 'Estimate'} updated={formatDate(movie.updated_at || movie.created_at)}/>}
    {movie?.box_office_data?.length>0&&<div className="overflow-x-auto border border-white/10"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-white/[0.04] text-muted"><tr>{['Day','Collection','Territory','Source','Date covered','Label'].map((h)=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{movie.box_office_data.map((row,i)=><tr key={i} className="border-t border-white/10"><td className="px-4 py-3 text-ivory">{row.day}</td><td className="numeric px-4 py-3 font-bold text-gold">{row.amount}</td><td className="px-4 py-3 text-muted">{row.territory || 'India net'}</td><td className="px-4 py-3">{row.source_url?<a href={row.source_url} target="_blank" rel="noreferrer" className="text-gold hover:underline">{row.source}</a>:row.source}</td><td className="px-4 py-3 text-muted">{row.date_covered || 'Not available'}</td><td className="px-4 py-3 text-muted">{row.label || 'Estimate'}</td></tr>)}</tbody></table></div>}
  </div>;
}
