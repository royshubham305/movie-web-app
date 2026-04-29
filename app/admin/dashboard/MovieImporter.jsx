'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { fetchTrendingMoviesAction, fetchMovieDetailsAction } from '@/app/actions/tmdb';
import { createMoviePost } from '@/app/actions/admin';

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
      box_office_data: [...prev.box_office_data, { day: boxDay, amount: boxAmount }]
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
    data.append('box_office_data', JSON.stringify(formData.box_office_data));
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
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
        <button 
          onClick={() => setSelectedMovie(null)}
          className="mb-4 text-sm text-gray-400 hover:text-white"
        >
          ← Back to List
        </button>
        
        <h2 className="text-2xl font-bold text-white mb-6">Create Post for: {formData.title}</h2>
        
        {message && (
          <div className={`p-4 mb-4 rounded ${message.type === 'success' ? 'bg-green-900/50 text-green-200' : 'bg-red-900/50 text-red-200'}`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-gray-400 text-sm mb-1">Title</label>
              <input 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white"
              />
            </div>
            
            <div>
              <label className="block text-gray-400 text-sm mb-1">Overview / Content</label>
              <textarea 
                value={formData.content}
                onChange={e => setFormData({...formData, content: e.target.value})}
                rows={6}
                className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-gray-400 text-sm mb-1">Image URL</label>
              <input 
                value={formData.image_url}
                onChange={e => setFormData({...formData, image_url: e.target.value})}
                placeholder="https://..."
                className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-gray-400 text-sm mb-1">Video Key (YouTube)</label>
              <input 
                value={formData.video_key}
                onChange={e => setFormData({...formData, video_key: e.target.value})}
                className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-gray-400 text-sm mb-1">Release Date</label>
                <input 
                  type="date"
                  value={formData.release_date}
                  onChange={e => setFormData({...formData, release_date: e.target.value})}
                  className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Rating</label>
                <input 
                  type="number" step="0.1"
                  value={formData.rating}
                  onChange={e => setFormData({...formData, rating: e.target.value})}
                  className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Box Office Section */}
            <div className="bg-slate-900 p-4 rounded border border-slate-700">
              <h3 className="font-bold text-yellow-500 mb-4">Box Office Collection</h3>
              
              <div className="flex gap-2 mb-4">
                <input 
                  placeholder="Day (e.g. Day 1)"
                  value={boxDay}
                  onChange={(e) => setBoxDay(e.target.value)}
                  className="flex-1 p-2 rounded bg-slate-800 border border-slate-600 text-white text-sm"
                />
                <input 
                  placeholder="Amount (e.g. 15 Cr)"
                  value={boxAmount}
                  onChange={(e) => setBoxAmount(e.target.value)}
                  className="flex-1 p-2 rounded bg-slate-800 border border-slate-600 text-white text-sm"
                />
                <button 
                  onClick={addBoxOfficeRow}
                  className="bg-green-600 px-4 rounded hover:bg-green-500 text-white font-bold"
                >
                  +
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {formData.box_office_data.map((row, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-800 p-2 rounded text-sm">
                    <span className="text-gray-300">{row.day}</span>
                    <span className="text-green-400 font-bold">{row.amount}</span>
                    <button 
                      onClick={() => removeBoxOfficeRow(idx)}
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {formData.box_office_data.length === 0 && (
                  <p className="text-gray-500 text-sm text-center italic">No data added yet</p>
                )}
              </div>
            </div>

            {/* Preview Image */}
            {formData.image_url && (
              <div className="relative w-full h-48 rounded overflow-hidden">
                <Image 
                  src={formData.image_url} 
                  alt="Preview" 
                  fill 
                  className="object-cover" 
                />
              </div>
            )}

            <div className="flex items-center gap-2 bg-slate-900 p-3 rounded border border-slate-700">
              <input
                type="checkbox"
                id="published"
                checked={formData.published}
                onChange={(e) => setFormData({...formData, published: e.target.checked})}
                className="w-5 h-5 rounded border-slate-600 bg-slate-800 text-purple-600 focus:ring-purple-500 focus:ring-offset-slate-900"
              />
              <label htmlFor="published" className="text-sm font-medium text-gray-300 cursor-pointer select-none">
                Publish to Latest News
              </label>
            </div>
            
            <button 
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-purple-600 py-3 rounded font-bold hover:bg-purple-500 disabled:opacity-50 text-white"
            >
              {saving ? 'Saving Post...' : 'Publish Movie Post'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="text-white">
      <h2 className="text-xl font-bold mb-6 flex justify-between items-center">
        <span>Trending Movies Import</span>
        <button 
          onClick={loadTrending} 
          className="text-sm bg-slate-700 px-3 py-1 rounded hover:bg-slate-600"
        >
          Refresh
        </button>
      </h2>
      
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading TMDB data...</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {movies.length > 0 ? movies.map(movie => (
            <div key={movie.id} className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 flex flex-col group">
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
                  <div className="w-full h-full bg-slate-700 flex items-center justify-center text-gray-500">No Image</div>
                )}
                
                {/* Overlay hint */}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white font-bold bg-blue-600 px-3 py-1 rounded">Import This</span>
                </div>
              </div>
              <div className="p-3 flex-1 flex flex-col">
                <h3 className="font-bold text-sm mb-1 line-clamp-1" title={movie.title}>{movie.title}</h3>
                <div className="flex justify-between items-center text-xs text-gray-400 mb-3">
                  <span>{movie.release_date?.split('-')[0]}</span>
                  <span className="text-yellow-500">★ {movie.vote_average?.toFixed(1)}</span>
                </div>
                <button 
                  onClick={() => handleSelectMovie(movie)}
                  className="mt-auto w-full bg-blue-600 py-2 rounded text-xs font-bold hover:bg-blue-500"
                >
                  Add as Post
                </button>
              </div>
            </div>
          )) : (
            <div className="col-span-full text-center text-gray-400">
                No movies found. Please check if TMDB_API_KEY is set in .env.local and restart server.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
