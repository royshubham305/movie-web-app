export const CATEGORIES = [
  { slug: 'bollywood', label: 'Bollywood' },
  { slug: 'hollywood', label: 'Hollywood' },
  { slug: 'tollywood', label: 'Tollywood' },
  { slug: 'south-indian', label: 'South Indian' },
  { slug: 'pan-india', label: 'Pan India Films' },
  { slug: 'anime', label: 'Anime' },
  { slug: 'ott', label: 'OTT Web Series' },
];
export function getCategoryLabel(slug) {
  return CATEGORIES.find((category) => category.slug === slug)?.label || String(slug || '').replaceAll('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
export function industryForLanguage(code) {
  if (code === 'hi') return 'Bollywood';
  if (code === 'te') return 'Tollywood';
  if (['ta', 'ml', 'kn'].includes(code)) return 'South Indian';
  if (code === 'en') return 'Hollywood';
  if (code === 'ja') return 'Anime';
  return 'Pan India Films';
}
