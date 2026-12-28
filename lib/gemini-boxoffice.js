import { boxOfficeSourceLinks, validateFetchedBoxOfficeRows } from './boxoffice-sources.mjs';
export async function fetchCitedBoxOffice(movieName) {
  const name = String(movieName || '').trim();
  const sources = boxOfficeSourceLinks(name);
  if (!name) return { success:false, status:'missing_name', message:'Enter a movie name first.', sources, rows:[] };
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { success:false, status:'not_configured', message:'Gemini live search is not configured. Open Sacnilk first from the source links, check the figure, then publish manually with source name, link, date and label. No direct Sacnilk API access is claimed.', sources, rows:[] };
  const prompt = `Search the live web for verified box office collection for the movie "${name}". Source priority: Sacnilk first, then Bollywood Hungama, Box Office India, Pinkvilla, official producer posts. Return ONLY JSON with shape {"rows":[{"day":"Day 1","amount_crore":0,"source_name":"","source_url":"","date_covered":"YYYY-MM-DD","label":"Estimate or Official","territory":"India net or India gross or Overseas or Worldwide"}],"direct_ott":false,"ott_source_name":"","ott_source_url":"","note":""}. Include a row only when a cited source directly supports the exact figure. Include lifetime or total rows when day wise rows are unavailable. Never estimate, calculate, convert from another total, or invent. If the film released direct on OTT and a cited source supports that, set direct_ott true with source. If no supported figure exists, return empty rows.`;
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':key},
      body:JSON.stringify({contents:[{parts:[{text:prompt}]}],tools:[{google_search:{}}],generationConfig:{temperature:0}}), cache:'no-store'
    });
    if (res.status === 429) return { success:false, status:'quota_blocked', message:'Gemini live search quota is blocked for this project. Use Sacnilk first from the source links and publish manually with source details. No figure was fetched or invented.', sources, rows:[] };
    if (!res.ok) return { success:false, status:'fetch_failed', message:`Gemini live search failed with status ${res.status}. Use the trusted source links and publish manually.`, sources, rows:[] };
    const data = await res.json();
    const candidate = data.candidates?.[0];
    const text = (candidate?.content?.parts || []).map((part) => part.text || '').join('').trim();
    let parsed; try { parsed = JSON.parse(text.replace(/^```json\s*/,'').replace(/```$/,'').trim()); } catch { parsed = { rows: [] }; }
    const rows = validateFetchedBoxOfficeRows(parsed.rows);
    const citations = (candidate?.groundingMetadata?.groundingChunks || []).map((chunk) => ({ title:chunk.web?.title || 'Source', url:chunk.web?.uri || '' })).filter((c) => c.url);
    const directOtt = Boolean(parsed.direct_ott && parsed.ott_source_url);
    return { success:rows.length > 0 || directOtt, status:rows.length ? 'fetched' : directOtt ? 'direct_ott' : 'not_available', message:rows.length ? 'Fetched cited rows. Check each source before publishing.' : directOtt ? 'Cited source says this film released direct on OTT, so no theatrical collection is shown.' : 'No cited figure was found from trusted sources. Nothing was invented.', sources, rows, citations, direct_ott:directOtt, ott_source_name:parsed.ott_source_name || '', ott_source_url:parsed.ott_source_url || '', note:parsed.note || '' };
  } catch {
    return { success:false, status:'fetch_failed', message:'Gemini live search could not complete. Use Sacnilk first from the source links and publish manually with source details.', sources, rows:[] };
  }
}
