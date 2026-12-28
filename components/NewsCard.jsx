import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { normalizeTitle, normalizeText, isFilmSpotlight, formatDate } from '@/lib/movie-utils.mjs';

export default function NewsCard({ post, href = `/news/${post.id}`, priority = false }) {
  const date = formatDate(post.created_at);
  const kind = isFilmSpotlight(post) ? 'Film spotlight' : 'News';

  return (
    <Link
      href={href}
      className="group flex h-full flex-col outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
    >
      {post.image_url && (
        <div className="relative mb-5 aspect-[16/10] w-full overflow-hidden bg-raised">
          <Image
            src={post.image_url}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col">
        <p className="numeric mb-2 text-xs text-white/40"><span className="font-semibold uppercase tracking-[0.14em] text-gold/80">{kind}</span>{date ? ` · ${date}` : ''}</p>
        <h3 className="mb-3 line-clamp-2 text-xl leading-snug text-ivory transition-colors group-hover:text-gold md:text-2xl">
          {normalizeTitle(post.title)}
        </h3>
        {post.content && (
          <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-muted">
            {normalizeText(post.content)}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
          {kind === 'News' ? 'Read the story' : 'Open film page'}
          <ArrowUpRight
            size={15}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
