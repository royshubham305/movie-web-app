// Pure helpers shared by server actions, pages and tests. No secrets here.

const LANGUAGE_NAMES = {
  hi: 'Hindi', en: 'English', te: 'Telugu', ta: 'Tamil', ml: 'Malayalam',
  kn: 'Kannada', bn: 'Bengali', mr: 'Marathi', pa: 'Punjabi', gu: 'Gujarati',
  or: 'Odia', ur: 'Urdu', ja: 'Japanese', ko: 'Korean', zh: 'Chinese',
  fr: 'French', es: 'Spanish', de: 'German', it: 'Italian', ru: 'Russian',
};

export function languageLabel(code) {
  if (!code) return 'Language not available';
  return LANGUAGE_NAMES[code] || code.toUpperCase();
}

// Fix spacing slips such as "Dhurandhar : The Revenge" or "gangs , corrupt".
export function normalizeTitle(value) {
  if (!value) return 'Untitled';
  return String(value)
    .replace(/\s+/g, ' ')
    .replace(/\s+([:,.!?])/g, '$1')
    .trim();
}

export function normalizeText(value) {
  if (!value) return '';
  return String(value).replace(/\s+([,.!?])/g, '$1').trim();
}

export function releaseYear(movie) {
  const date = movie?.release_date || movie?.first_air_date || '';
  const year = String(date).slice(0, 4);
  return /^\d{4}$/.test(year) ? year : null;
}

// A rating is shown only when it means something. Zero ratings are hidden.
// TMDB ratings need enough votes. A perfect 10 with few or unknown votes is
// hidden because it reads as fake in a presentation.
export function ratingDisplay(movie) {
  const rating = Number(movie?.vote_average ?? movie?.rating);
  if (!Number.isFinite(rating) || rating <= 0) return null;
  const votes = Number(movie?.vote_count);
  const hasVotes = Number.isFinite(votes) && votes > 0;
  if (hasVotes && votes < 25) return null;
  if (!hasVotes && rating >= 10) return null;
  return { rating, votes: hasVotes ? votes : null };
}

// Search result rows may show the rating with its vote count even when the
// vote count is small, because the count itself explains the number.
export function searchRatingLabel(movie) {
  const rating = Number(movie?.vote_average ?? movie?.rating);
  if (!Number.isFinite(rating) || rating <= 0) return null;
  const votes = Number(movie?.vote_count);
  if (Number.isFinite(votes) && votes > 0) {
    return `${rating.toFixed(1)} from ${votes.toLocaleString('en-IN')} votes`;
  }
  if (rating >= 10) return null;
  return rating.toFixed(1);
}

function titleScore(movie, query) {
  const title = normalizeTitle(movie?.title || movie?.name || '').toLowerCase();
  const original = normalizeTitle(movie?.original_title || '').toLowerCase();
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  if (title === q || original === q) return 100;
  if (title.startsWith(q)) return 60;
  if (title.includes(q)) return 30;
  return 0;
}

// Name only search sorting. Exact title first, then popularity and votes.
// Poster is never required, so old and upcoming films still appear.
export function sortSearchResults(results, query = '') {
  const seen = new Set();
  const unique = [];
  for (const movie of results || []) {
    if (!movie || movie.id == null || seen.has(movie.id)) continue;
    seen.add(movie.id);
    unique.push(movie);
  }
  return unique.sort((a, b) => {
    const scoreDiff = titleScore(b, query) - titleScore(a, query);
    if (scoreDiff !== 0) return scoreDiff;
    const popDiff = (Number(b.popularity) || 0) - (Number(a.popularity) || 0);
    if (Math.abs(popDiff) > 0.001) return popDiff;
    return (Number(b.vote_count) || 0) - (Number(a.vote_count) || 0);
  });
}

// Box office amounts are stored as text such as "53.75 Cr", "15 Cr",
// "1,85,11,510" or "250 Lakh". Convert everything to crore for display.
export function parseAmountToCrore(amount) {
  if (amount == null) return null;
  const raw = String(amount).trim();
  if (!raw) return null;
  const value = parseFloat(raw.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(value)) return null;
  const lower = raw.toLowerCase();
  if (lower.includes('cr')) return value;
  if (lower.includes('lakh') || lower.includes('lac')) return value / 100;
  if (lower.includes('million')) return value / 10;
  // A large plain number is rupees, for example 1,85,11,510.
  if (value >= 100000) return value / 10000000;
  // A small plain number entered by admin is read as crore.
  return value;
}

export function formatCrore(amount) {
  const crore = parseAmountToCrore(amount);
  if (crore == null) return 'Not available';
  const formatted = crore.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `₹${formatted} Cr`;
}

export function boxOfficeTotalCrore(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  let total = 0;
  let found = false;
  for (const row of rows) {
    const crore = parseAmountToCrore(row?.amount);
    if (crore != null) {
      total += crore;
      found = true;
    }
  }
  return found ? total : null;
}

export function formatCroreValue(crore) {
  if (crore == null || !Number.isFinite(crore)) return 'Not available';
  return `₹${crore.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} Cr`;
}

// Rows in the news table with a tmdb_id are film pages or spotlights.
// Rows without one are real news posts written by admin.
export function isFilmSpotlight(post) {
  return Boolean(post?.tmdb_id);
}

export function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
