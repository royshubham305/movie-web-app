'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { fetchTrendingMoviesAction, fetchMovieDetailsAction } from '@/app/actions/tmdb';
import { createMoviePost } from '@/app/actions/admin';
import { sortBoxOfficeRows } from '@/lib/boxoffice';
import { ArrowLeft, Plus, X } from 'lucide-react';

export default function MovieImporter() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: '',
    video_key: '',
    tmdb_id: '',
    release_date: '',
    rating: '',
    box_office_data: [],
    published: true
  });

  const [boxDay, setBoxDay] = useState('');
  const [boxAmount, setBoxAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadTrending();
  }, []);

  async function loadTrending() {
    setLoading(true);
    try {
        const data = await fetchTrendingMoviesAction();
        if (data && data.results) {
            setMovies(data.results);
        }
    } catch (e) {
        console.error("Failed to load trending", e);
    }
    setLoading(false);
  }

  async function handleSelectMovie(movie) {
    setLoading(true);
    const details = await fetchMovieDetailsAction(movie.id);
    setLoading(false);

    if (!details) return;

    // Find trailer
    const trailer = details.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube') 
      || details.videos?.results?.find(v => v.site === 'YouTube');

    setSelectedMovie(details);
    setFormData({
      title: details.title,
      content: details.overview,
      image_url: `https://image.tmdb.org/t/p/original${details.poster_path}`,
      video_key: trailer ? trailer.key : '',
      tmdb_id: details.id.toString(),
      release_date: details.release_date,
      rating: details.vote_average.toString(),
      box_office_data: [],
      published: true
    });
    setMessage(null);
  }

  function addBoxOfficeRow() {
    if (!boxDay || !boxAmount) return;
    setFormData(prev => ({
      ...prev,
      box_office_data: sortBoxOfficeRows([...prev.box_office_data, { day: boxDay, amount: boxAmount }])
    }));
    setBoxDay('');
    setBoxAmount('');
  }

  function removeBoxOfficeRow(index) {
    setFormData(prev => ({
      ...prev,
      box_office_data: prev.box_office_data.filter((_, i) => i !== index)
    }));
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);

    const data = new FormData();
    data.append('title', formData.title);
    data.append('content', formData.content);
    data.append('image_url', formData.image_url);
    data.append('video_key', formData.video_key || '');
    data.append('tmdb_id', formData.tmdb_id);
    data.append('release_date', formData.release_date || '');
    data.append('rating', formData.rating || '');
    data.append('box_office_data', JSON.stringify(sortBoxOfficeRows(formData.box_office_data)));
    data.append('published', formData.published);

    const result = await createMoviePost(null, data);
    
    setSaving(false);
    if (result.type === 'success') {
      setMessage({ type: 'success', text: result.message });
      setSelectedMovie(null); // Reset
      // Optionally refresh news list?
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  }

  if (selectedMovie) {
    return (
      <div className="bg-white/[0.04] p-6 border border-white/10">
        <button 
          onClick={() => setSelectedMovie(null)}
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ivory"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to List
        </button>
        
        <h2 className="text-2xl text-ivory mb-6">Create Post for: {formData.title}</h2>
        
        {message && (
          <div className={`p-4 mb-4  ${message.type === 'success' ? 'bg-gold/10 text-gold' : 'bg-red-950/20 text-red-200'}`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-muted text-sm mb-1">Title</label>
              <input 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full bg-white/[0.03] border border-white/15 p-2 text-sm text-ivory outline-none focus:border-gold/70"
              />
            </div>
            
            <div>
              <label className="block text-muted text-sm mb-1">Overview / Content</label>
              <textarea 
                value={formData.content}
                onChange={e => setFormData({...formData, content: e.target.value})}
                rows={6}
                className="w-full bg-white/[0.03] border border-white/15 p-2 text-sm text-ivory outline-none focus:border-gold/70"
              />
            </div>

            <div>
              <label className="block text-muted text-sm mb-1">Image URL</label>
              <input 
                value={formData.image_url}
                onChange={e => setFormData({...formData, image_url: e.target.value})}
                placeholder="https://..."
                className="w-full bg-white/[0.03] border border-white/15 p-2 text-sm text-ivory outline-none focus:border-gold/70"
              />
            </div>

            <div>
              <label className="block text-muted text-sm mb-1">Video Key (YouTube)</label>
              <input 
                value={formData.video_key}
                onChange={e => setFormData({...formData, video_key: e.target.value})}
                className="w-full bg-white/[0.03] border border-white/15 p-2 text-sm text-ivory outline-none focus:border-gold/70"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-muted text-sm mb-1">Release Date</label>
                <input 
                  type="date"
                  value={formData.release_date}
                  onChange={e => setFormData({...formData, release_date: e.target.value})}
                  className="w-full bg-white/[0.03] border border-white/15 p-2 text-sm text-ivory outline-none focus:border-gold/70"
                />
              </div>
              <div>
                <label className="block text-muted text-sm mb-1">Rating</label>
                <input 
                  type="number" step="0.1"
                  value={formData.rating}
                  onChange={e => setFormData({...formData, rating: e.target.value})}
                  className="w-full bg-white/[0.03] border border-white/15 p-2 text-sm text-ivory outline-none focus:border-gold/70"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Box Office Section */}
            <div className="bg-white/[0.02] p-4 border border-white/10">
              <h3 className="font-semibold text-gold mb-4">Box Office Collection</h3>
              
              <div className="flex gap-2 mb-4">
                <input 
                  placeholder="Day (e.g. Day 1)"
                  value={boxDay}
                  onChange={(e) => setBoxDay(e.target.value)}
                  className="min-w-0 flex-1 p-2 bg-white/[0.04] border border-white/15 text-ivory text-sm"
                />
                <input 
                  placeholder="Amount (e.g. 15 Cr)"
                  value={boxAmount}
                  onChange={(e) => setBoxAmount(e.target.value)}
                  className="min-w-0 flex-1 p-2 bg-white/[0.04] border border-white/15 text-ivory text-sm"
                />
                <button 
                  onClick={addBoxOfficeRow}
                  aria-label="Add box-office row"
                  className="bg-gold px-4 py-2 text-sm font-bold text-ink hover:bg-amber-300"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {formData.box_office_data.map((row, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white/[0.04] p-2 border border-white/10 text-sm">
                    <span className="text-ivory/80">{row.day}</span>
                    <span className="numeric text-gold font-semibold">{row.amount}</span>
                    <button 
                      onClick={() => removeBoxOfficeRow(idx)}
                      aria-label={`Remove ${row.day}`}
                      className="text-red-400 hover:text-red-300"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))}
                {formData.box_office_data.length === 0 && (
                  <p className="text-muted text-sm text-center italic">No data added yet</p>
                )}
              </div>
            </div>

            {/* Preview Image */}
            {formData.image_url && (
              <div className="relative w-full h-48 overflow-hidden">
                <Image 
                  src={formData.image_url} 
                  alt="Preview" 
                  fill 
                  className="object-cover" 
                />
              </div>
            )}

            <div className="flex items-center gap-2 bg-white/[0.02] p-3 border border-white/10">
              <input
                type="checkbox"
                id="published"
                checked={formData.published}
                onChange={(e) => setFormData({...formData, published: e.target.checked})}
                className="h-5 w-5 accent-gold"
              />
              <label htmlFor="published" className="text-sm font-medium text-ivory/80 cursor-pointer select-none">
                Publish to Latest News
              </label>
            </div>
            
            <button 
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-gold py-3 text-sm font-bold text-ink hover:bg-amber-300 disabled:opacity-50"
            >
              {saving ? 'Saving Post...' : 'Publish Movie Post'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-ivory">
      <h2 className="text-xl mb-4 flex justify-between items-center">
        <span>Trending Movies Import</span>
        <button 
          onClick={loadTrending} 
          className="text-sm bg-white/[0.08] px-3 py-1 hover:bg-white/[0.12]"
        >
          Refresh
        </button>
      </h2>

      <details className="mb-6 border border-white/10 bg-white/[0.02]">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-ivory [&::-webkit-details-marker]:hidden">
          How importing works
        </summary>
        <ol className="list-inside list-decimal space-y-2 border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-muted">
          <li>Pick a poster. The title, overview, poster, trailer key, and rating come from TMDB.</li>
          <li>Review the fields, then add box-office rows. They are sorted by day number for you.</li>
          <li>Tick Publish to Latest News if the post should appear in the news feed.</li>
          <li>Press Publish Movie Post to create the page.</li>
        </ol>
      </details>
      
      {loading ? (
        <div className="text-center py-12 text-muted">Loading TMDB data...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {movies.length > 0 ? movies.map(movie => (
            <div key={movie.id} className="bg-white/[0.04] overflow-hidden border border-white/10 flex flex-col group">
              <div 
                className="relative aspect-[2/3] w-full cursor-pointer overflow-hidden"
                onClick={() => handleSelectMovie(movie)}
              >
                {movie.poster_path ? (
                  <Image 
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-white/[0.08] flex items-center justify-center text-muted">No Image</div>
                )}
                
                {/* Overlay hint */}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-ink font-bold bg-gold px-3 py-1">Import This</span>
                </div>
              </div>
              <div className="p-3 flex-1 flex flex-col">
                <h3 className="font-bold text-sm mb-1 line-clamp-1" title={movie.title}>{movie.title}</h3>
                <div className="flex justify-between items-center text-xs text-muted mb-3">
                  <span>{movie.release_date?.split('-')[0]}</span>
                  <span className="text-gold">★ {movie.vote_average?.toFixed(1)}</span>
                </div>
                <button 
                  onClick={() => handleSelectMovie(movie)}
                  className="mt-auto w-full bg-gold py-2 text-xs font-bold text-ink hover:bg-amber-300"
                >
                  Add as Post
                </button>
              </div>
            </div>
          )) : (
            <div className="col-span-full text-center text-muted">
                No movies found. Please check if TMDB_API_KEY is set in .env.local and restart server.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
