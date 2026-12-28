import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

export default function NewsCard({ post, href = `/news/${post.id}`, priority = false }) {
  const date = new Date(post.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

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
        <p className="numeric mb-2 text-xs text-white/40">{date}</p>
        <h3 className="mb-3 line-clamp-2 text-xl leading-snug text-ivory transition-colors group-hover:text-gold md:text-2xl">
          {post.title}
        </h3>
        {post.content && (
          <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-muted">
            {post.content}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
          Read the story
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
