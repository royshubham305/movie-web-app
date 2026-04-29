'use client';

import { useState } from 'react';
import Link from 'next/link';
import SearchBar from './SearchBar';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50 border-b border-slate-800">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 hover:scale-105 active:scale-95 transition-transform inline-block cursor-pointer">
          AB Reviews
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          <Link href="/" className="hover:text-yellow-400 font-medium transition-colors">Home</Link>
          
          {/* Categories Dropdown */}
          <div className="relative group">
            <button className="flex items-center space-x-1 hover:text-yellow-400 font-medium py-2 transition-colors">
              <span>Categories</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div className="absolute top-full left-0 mt-0 w-48 bg-slate-800 rounded-lg shadow-xl border border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top z-50 overflow-hidden">
              <div className="py-2">
                <Link href="/category/bollywood" className="block px-4 py-2 hover:bg-slate-700 hover:text-yellow-400 transition-colors">Bollywood</Link>
                <Link href="/category/hollywood" className="block px-4 py-2 hover:bg-slate-700 hover:text-yellow-400 transition-colors">Hollywood</Link>
                <Link href="/category/tollywood" className="block px-4 py-2 hover:bg-slate-700 hover:text-yellow-400 transition-colors">Tollywood</Link>
                <Link href="/category/anime" className="block px-4 py-2 hover:bg-slate-700 hover:text-yellow-400 transition-colors">Anime</Link>
                <Link href="/category/ott" className="block px-4 py-2 hover:bg-slate-700 hover:text-yellow-400 transition-colors">OTT / Web Series</Link>
              </div>
            </div>
          </div>

          <Link href="/news" className="hover:text-yellow-400 font-medium transition-colors">News</Link>
          <Link href="/box-office" className="hover:text-yellow-400 font-medium text-yellow-500 border-b-2 border-transparent hover:border-yellow-500 transition-all">Box Office</Link>
          
          <div className="w-64">
            <SearchBar />
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden text-slate-300 hover:text-white focus:outline-none"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-800 border-t border-slate-700">
          <div className="px-4 py-4 space-y-4">
            <div className="mb-4">
              <SearchBar />
            </div>
            
            <Link 
              href="/" 
              className="block text-slate-300 hover:text-yellow-400 font-medium py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>

            {/* Mobile Categories */}
            <div>
              <button 
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="flex items-center justify-between w-full text-slate-300 hover:text-yellow-400 font-medium py-2"
              >
                <span>Categories</span>
                <svg className={`w-4 h-4 transform transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {isCategoryOpen && (
                <div className="pl-4 mt-2 space-y-2 border-l-2 border-slate-700 ml-2">
                  <Link href="/category/bollywood" className="block text-slate-400 hover:text-yellow-400 py-1" onClick={() => setIsMenuOpen(false)}>Bollywood</Link>
                  <Link href="/category/hollywood" className="block text-slate-400 hover:text-yellow-400 py-1" onClick={() => setIsMenuOpen(false)}>Hollywood</Link>
                  <Link href="/category/tollywood" className="block text-slate-400 hover:text-yellow-400 py-1" onClick={() => setIsMenuOpen(false)}>Tollywood</Link>
                  <Link href="/category/anime" className="block text-slate-400 hover:text-yellow-400 py-1" onClick={() => setIsMenuOpen(false)}>Anime</Link>
                  <Link href="/category/ott" className="block text-slate-400 hover:text-yellow-400 py-1" onClick={() => setIsMenuOpen(false)}>OTT / Web Series</Link>
                </div>
              )}
            </div>

            <Link 
              href="/news" 
              className="block text-slate-300 hover:text-yellow-400 font-medium py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              News
            </Link>
            
            <Link 
              href="/box-office" 
              className="block text-yellow-500 font-medium py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Box Office
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
