'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="relative" role="search">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35"
      />
      <input
        type="search"
        placeholder="Search films, series, news"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search films, series, and news"
        className="h-10 w-full rounded-none border border-white/15 bg-white/[0.04] pl-9 pr-9 text-sm text-ivory outline-none transition-colors placeholder:text-white/50 hover:border-white/25 focus:border-gold/70 [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center text-white/40 hover:text-ivory"
        >
          <X size={14} />
        </button>
      )}
    </form>
  );
}
