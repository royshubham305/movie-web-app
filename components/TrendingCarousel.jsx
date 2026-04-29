'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BACKDROP_BASE_URL, IMAGE_BASE_URL } from '@/lib/tmdb';

export default function TrendingCarousel({ movies = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-play
  useEffect(() => {
    if (movies.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [movies.length, isHovered]);

  if (!movies.length) return null;

  const currentMovie = movies[currentIndex];

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % movies.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
  };

  const getImageUrl = (path, baseUrl) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('/_next')) return path;
    return `${baseUrl}${path}`;
  };

  return (
    <div 
      className="relative w-full h-[400px] sm:h-[450px] md:h-[550px] lg:h-[600px] rounded-2xl overflow-hidden bg-slate-900 shadow-2xl group border border-slate-800"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
        {/* Background Image with Transition Effect */}
        <div key={currentMovie.id} className="absolute inset-0 animate-fadeIn">
            {currentMovie.backdrop_path ? (
                <Image
                    src={getImageUrl(currentMovie.backdrop_path, BACKDROP_BASE_URL)}
                    alt={currentMovie.title}
                    fill
                    className="object-cover opacity-60"
                    priority
                />
            ) : (
                 <Image
                    src={getImageUrl(currentMovie.poster_path, IMAGE_BASE_URL)}
                    alt={currentMovie.title}
                    fill
                    className="object-cover opacity-60"
                    priority
                />
            )}
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/40 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 text-white z-10 flex flex-col justify-end h-full pointer-events-none">
            <div className="pointer-events-auto max-w-3xl animate-slideUp">
                <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] leading-tight tracking-tight">
                    {currentMovie.title}
                </h2>
                
                <div className="flex flex-wrap items-center gap-4 text-sm md:text-base mb-6 text-gray-200">
                    <span className="bg-yellow-500 text-black font-bold px-3 py-1 rounded-md text-xs uppercase tracking-wider">
                       Trending
                    </span>
                    {currentMovie.vote_average > 0 && (
                        <span className="flex items-center gap-1 text-yellow-400 font-bold">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
                            {currentMovie.vote_average?.toFixed(1)}
                        </span>
                    )}
                    <span>{currentMovie.release_date?.split('-')[0]}</span>
                    {currentMovie.original_language && (
                        <span className="uppercase border border-white/30 px-2 py-0.5 rounded text-xs">
                            {currentMovie.original_language}
                        </span>
                    )}
                </div>

                <p className="hidden md:block text-gray-300 text-lg mb-8 line-clamp-3 max-w-2xl drop-shadow-md leading-relaxed">
                    {currentMovie.overview}
                </p>

                <div className="flex items-center gap-4">
                     <Link 
                        href={`/movie/${currentMovie.id}`}
                        className="bg-purple-600 hover:bg-purple-700 hover:scale-105 transform transition-all duration-300 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 shadow-lg shadow-purple-900/30 group/btn"
                     >
                        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        Watch Now
                     </Link>
                     <button className="bg-white/10 hover:bg-white/20 hover:scale-105 backdrop-blur-md border border-white/20 text-white px-6 py-4 rounded-xl font-bold transition-all duration-300">
                        + Watchlist
                     </button>
                </div>
            </div>
        </div>

        {/* Navigation Buttons */}
        <button 
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-purple-600/80 text-white p-4 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 -translate-x-4 group-hover:translate-x-0"
        >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"></path></svg>
        </button>
        <button 
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-purple-600/80 text-white p-4 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 translate-x-4 group-hover:translate-x-0"
        >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"></path></svg>
        </button>

        {/* Dots */}
        <div className="absolute bottom-6 right-8 flex gap-2 z-20">
            {movies.map((_, idx) => (
                <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-purple-500' : 'w-2 bg-slate-600/80 hover:bg-white'}`}
                />
            ))}
        </div>
    </div>
  );
}
