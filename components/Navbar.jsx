'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SearchBar from './SearchBar';
import { ChevronDown, Menu, X } from 'lucide-react';
import { CATEGORIES as CATEGORY_LINKS } from '@/lib/categories';

const CATEGORIES = CATEGORY_LINKS.map((category) => ({
  href: `/category/${category.slug}`,
  label: category.label,
}));

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/news', label: 'News' },
  { href: '/box-office', label: 'Box office' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const categoryButtonRef = useRef(null);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsCategoryOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setIsMenuOpen(false);
      setIsCategoryOpen(false);
      categoryButtonRef.current?.blur();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const isCategoryActive = pathname.startsWith('/category');

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 md:h-[72px] md:px-8">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="AB Reviews, home">
          <span className="grid h-9 w-9 place-items-center border border-gold/50 font-display text-lg leading-none text-gold transition-colors group-hover:border-gold group-hover:bg-gold/10">
            AB
          </span>
          <span className="font-display text-lg leading-none text-ivory sm:text-[1.4rem]">
            Reviews
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={`text-sm font-semibold transition-colors hover:text-ivory ${
                isActive(link.href) ? 'text-ivory' : 'text-muted'
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setIsCategoryOpen(true)}
            onMouseLeave={() => setIsCategoryOpen(false)}
          >
            <button
              ref={categoryButtonRef}
              type="button"
              onClick={() => setIsCategoryOpen((open) => !open)}
              aria-expanded={isCategoryOpen}
              aria-controls="category-menu"
              className={`flex items-center gap-1.5 py-2 text-sm font-semibold transition-colors hover:text-ivory ${
                isCategoryActive ? 'text-ivory' : 'text-muted'
              }`}
            >
              Categories
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform duration-200 ${isCategoryOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <div
              id="category-menu"
              className={`absolute left-1/2 top-full w-56 -translate-x-1/2 border border-white/10 bg-raised p-2 shadow-2xl shadow-black/50 transition-opacity duration-150 ${
                isCategoryOpen ? 'visible opacity-100' : 'invisible opacity-0'
              }`}
            >
              {CATEGORIES.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  onClick={() => setIsCategoryOpen(false)}
                  className="block px-3 py-2 text-sm text-muted transition-colors hover:bg-white/5 hover:text-ivory"
                >
                  {category.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="w-56 lg:w-64">
            <SearchBar />
          </div>
        </nav>

        <button
          type="button"
          className="grid min-h-11 min-w-11 place-items-center text-ivory transition-colors hover:text-gold md:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div
        id="mobile-menu"
        hidden={!isMenuOpen}
        className="border-t border-white/10 bg-ink md:hidden"
      >
        <div className="space-y-6 px-4 py-6">
          <SearchBar />

          <nav aria-label="Mobile" className="flex flex-col">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={`flex items-center justify-between border-b border-white/[0.07] py-3 text-base ${
                  isActive(link.href) ? 'text-gold' : 'text-ivory'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Browse</p>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  className="border border-white/10 px-3 py-2.5 text-sm text-muted hover:border-white/20 hover:text-ivory"
                >
                  {category.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
