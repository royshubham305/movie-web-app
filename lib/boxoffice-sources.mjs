export const BOX_OFFICE_SOURCE_PRIORITY = [
  { name:'Sacnilk', domain:'sacnilk.com' },
  { name:'Bollywood Hungama', domain:'bollywoodhungama.com' },
  { name:'Box Office India', domain:'boxofficeindia.com' },
  { name:'Pinkvilla', domain:'pinkvilla.com' },
  { name:'Official producer posts', domain:null },
];
export function boxOfficeSourceLinks(movieName) {
  const name=String(movieName||'').trim();
  return BOX_OFFICE_SOURCE_PRIORITY.map((source)=>{
    const query=source.domain ? `site:${source.domain} ${name} box office collection` : `${name} official producer box office collection post`;
    return {...source, url:`https://www.google.com/search?q=${encodeURIComponent(query)}`};
  });
}
export function validateFetchedBoxOfficeRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row)=>({
    day:String(row.day||'').trim(),
    amount:`${Number(row.amount_crore ?? row.amount)} Cr`,
    amount_crore:Number(row.amount_crore ?? row.amount),
    source:String(row.source_name||row.source||'').trim(),
    source_url:String(row.source_url||'').trim(),
    date_covered:String(row.date_covered||'').trim(),
    label:row.label==='Official'?'Official':'Estimate',
    territory:String(row.territory||'').trim(),
  })).filter((row)=>row.day && Number.isFinite(row.amount_crore) && row.amount_crore>0 && row.source && /^https?:\/\//.test(row.source_url));
}
