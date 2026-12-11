export const CATEGORIES = [
  { slug: 'bollywood', label: 'Bollywood' },
  { slug: 'hollywood', label: 'Hollywood' },
  { slug: 'tollywood', label: 'Tollywood' },
  { slug: 'anime', label: 'Anime' },
  { slug: 'ott', label: 'OTT / Web series' },
];

export function getCategoryLabel(slug) {
  return CATEGORIES.find((category) => category.slug === slug)?.label
    || slug.charAt(0).toUpperCase() + slug.slice(1);
}
