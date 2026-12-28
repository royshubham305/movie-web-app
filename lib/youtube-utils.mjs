export const AB_REVIEWS_CHANNEL_ID = 'UC3ku5JX-isEbC70j019iIgw';
export function parseYouTubeVideoId(value) {
  const text = String(value || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;
  try {
    const url = new URL(text);
    if (url.hostname.includes('youtu.be')) return url.pathname.split('/').filter(Boolean)[0] || null;
    if (url.searchParams.get('v')) return url.searchParams.get('v');
    const parts = url.pathname.split('/').filter(Boolean);
    const marker = parts.findIndex((part) => ['shorts','embed','live'].includes(part));
    if (marker >= 0 && parts[marker+1]) return parts[marker+1];
  } catch {}
  return null;
}
export function youtubeThumbnail(videoId) { return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`; }
export function youtubeWatchUrl(videoId) { return `https://www.youtube.com/watch?v=${videoId}`; }
