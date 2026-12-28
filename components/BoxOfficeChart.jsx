'use client';
import { useMemo, useState } from 'react';
import { parseAmountToCrore, formatCroreValue } from '@/lib/movie-utils.mjs';
import { sortBoxOfficeRows } from '@/lib/boxoffice';

const COLORS=['#d4af37','#f5d67b','#b8860b','#e8c766','#8a6d1f','#fff2c2'];
export default function BoxOfficeChart({ data, source, label, updated }) {
  const [view,setView]=useState('bar');
  const rows=useMemo(()=>sortBoxOfficeRows(Array.isArray(data)?data:[]).map((row)=>({...row,value:parseAmountToCrore(row.amount)||0})).filter((row)=>row.value>0),[data]);
  const territory=useMemo(()=>{ const map=new Map(); rows.forEach((row)=>{ const key=row.territory||row.share_label; if(key) map.set(key,(map.get(key)||0)+row.value); }); return [...map.entries()].map(([name,value])=>({name,value})); },[rows]);
  if(!rows.length) return <p className="border border-white/10 px-5 py-10 text-center text-sm text-muted">No day wise collection data is published yet, so no chart is shown.</p>;
  const max=Math.max(...rows.map((r)=>r.value),1);
  const linePoints=rows.map((row,index)=>`${rows.length===1?50:(index/(rows.length-1))*100},${92-(row.value/max)*82}`).join(' ');
  const pieTotal=territory.reduce((sum,item)=>sum+item.value,0);
  let pieStart=0; const pieStops=territory.map((item,index)=>{ const start=pieStart; pieStart+=(item.value/pieTotal)*360; return `${COLORS[index%COLORS.length]} ${start}deg ${pieStart}deg`; }).join(', ');
  const views=[['bar','Bar graph'],['line','Line graph'],...(territory.length>1?[['pie','Pie chart']]:[])];
  return <figure className="border border-white/10 bg-raised/30 p-4 sm:p-5">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <figcaption className="text-sm font-semibold text-ivory">Graphical data analysis</figcaption>
      <div className="flex gap-2" role="group" aria-label="Chart type">{views.map(([id,text])=><button key={id} type="button" onClick={()=>setView(id)} aria-pressed={view===id} className={`border px-3 py-1.5 text-xs font-semibold ${view===id?'border-gold bg-gold text-ink':'border-white/15 text-muted hover:text-ivory'}`}>{text}</button>)}</div>
    </div>
    {view==='bar' && <div className="flex h-56 items-stretch gap-2 overflow-x-auto pb-1 sm:gap-3">{rows.map((row,index)=><div key={`${row.day}-${index}`} className="group flex min-w-[44px] flex-1 flex-col" title={`${row.day}: ${formatCroreValue(row.value)}`}>
      <span className="numeric mb-1 text-center text-[10px] font-semibold text-gold">{formatCroreValue(row.value)}</span>
      <div className="flex flex-1 items-end border-b border-white/10"><div role="img" aria-label={`${row.day} ${formatCroreValue(row.value)}`} className="w-full bg-gold/75 transition-colors group-hover:bg-gold" style={{height:`${Math.max((row.value/max)*100,3)}%`}}/></div>
      <span className="mt-2 truncate text-center text-[10px] text-white/45">{row.day}</span></div>)}</div>}
    {view==='line' && <div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-56 w-full border-b border-l border-white/10" role="img" aria-label="Day wise collection line graph">
        {[25,50,75].map((y)=><line key={y} x1="0" x2="100" y1={y} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="0.3"/>)}
        <polyline points={linePoints} fill="none" stroke="#d4af37" strokeWidth="1.4" vectorEffect="non-scaling-stroke"/>
        {rows.map((row,index)=>{const x=rows.length===1?50:(index/(rows.length-1))*100; const y=92-(row.value/max)*82; return <circle key={index} cx={x} cy={y} r="1.4" fill="#f5d67b"><title>{row.day}: {formatCroreValue(row.value)}</title></circle>;})}
      </svg>
      <div className="mt-3 flex justify-between gap-2 overflow-x-auto text-[10px] text-white/45">{rows.map((row,index)=><span key={index} className="shrink-0 text-center">{row.day}<br/><span className="numeric text-gold">{formatCroreValue(row.value)}</span></span>)}</div>
    </div>}
    {view==='pie' && territory.length>1 && <div className="grid items-center gap-6 sm:grid-cols-[220px_minmax(0,1fr)]">
      <div role="img" aria-label="Territory share pie chart" className="mx-auto h-52 w-52 rounded-full border border-white/10" style={{background:`conic-gradient(${pieStops})`}}/>
      <ul className="space-y-3">{territory.map((item,index)=><li key={item.name} className="flex items-center justify-between gap-4 border-b border-white/10 pb-2 text-sm"><span className="flex items-center gap-2 text-muted"><span className="h-3 w-3" style={{background:COLORS[index%COLORS.length]}}/>{item.name}</span><span className="numeric font-semibold text-ivory">{formatCroreValue(item.value)} · {((item.value/pieTotal)*100).toFixed(1)}%</span></li>)}</ul>
    </div>}
    <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-white/45">Day wise collection in crore{source?` · Source: ${source}`:''}{label?` · ${label}`:''}{updated?` · Updated ${updated}`:''}</p>
  </figure>;
}
