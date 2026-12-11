'use client';

import { useState, useEffect, useCallback } from 'react';
import { searchMoviesAction, fetchTrendingMoviesAction, fetchMovieDetailsAction } from '@/app/actions/tmdb';
import { 
  addCustomTrending, 
  removeCustomTrending, 
  getCustomTrendingMovies,
  getMoviePostByTmdbId,
  createOrUpdateMoviePost 
} from '@/app/actions/admin';
import { IMAGE_BASE_URL } from '@/lib/tmdb';
import { sortBoxOfficeRows } from '@/lib/boxoffice';
import Image from 'next/image';
import { X } from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'World Level' },
  { id: 'bollywood', label: 'Bollywood' },
  { id: 'hollywood', label: 'Hollywood' },
  { id: 'tollywood', label: 'Tollywood' },
];

export default function TrendingManager() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [currentMovies, setCurrentMovies] = useState([]);
  
  // Search & Suggestions State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [importingId, setImportingId] = useState(null);

  // Revenue/Post Modal State
  const [revenueModal, setRevenueModal] = useState({ isOpen: false, movie: null, post: null, isNewImport: false });
  const [revenueForm, setRevenueForm] = useState({
    title: '',
    content: '',
    image_url: '',
    video_key: '',
    release_date: '',
    rating: '',
    day: '',
    amount: '',
    data: [],
    published: false
  });
  const [savingRevenue, setSavingRevenue] = useState(false);

  const fetchCurrentMovies = useCallback(async () => {
    setLoading(true);
    try {
      const movies = await getCustomTrendingMovies(activeCategory);
      setCurrentMovies(movies || []);
    } catch (error) {
      console.error('Failed to fetch current movies', error);
    } finally {
      setLoading(false);
    }
  }, [activeCategory]);

  const fetchSuggestions = useCallback(async () => {
    setSuggestionsLoading(true);
    try {
      // Fetch trending movies as suggestions for "Latest"
      const data = await fetchTrendingMoviesAction(activeCategory);
      setSuggestions(data?.results?.slice(0, 10) || []);
    } catch (error) {
      console.error('Failed to fetch suggestions', error);
    } finally {
      setSuggestionsLoading(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    fetchCurrentMovies();
    fetchSuggestions();
  }, [activeCategory, fetchCurrentMovies, fetchSuggestions]);

  const handleSearch = useCallback(async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setSearchLoading(true);
    try {
      const data = await searchMoviesAction(searchQuery);
      setSearchResults(data?.results || []);
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setSearchLoading(false);
    }
  }, [searchQuery]);

  // Trigger search when typing stops
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchQuery.trim()) {
        handleSearch();
      } else {
        setSearchResults([]);
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchQuery, handleSearch]);

  const handleAdd = async (movie) => {
    setImportingId(movie.id);
    try {
      await openRevenueModal(movie, true);
    } catch (error) {
      console.error('Add failed', error);
      alert('Failed to prepare import');
    } finally {
      setImportingId(null);
    }
  };

  const handleRemove = async (movieId) => {
    if (!confirm('Are you sure you want to remove this movie from trending?')) return;
    
    try {
      const result = await removeCustomTrending(movieId.toString(), activeCategory);
      if (result.success) {
        fetchCurrentMovies();
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error('Remove failed', error);
    }
  };

  // --- Revenue / Post Management ---

  const openRevenueModal = async (movie, isNewImport = false) => {
    setRevenueModal({ isOpen: true, movie, post: null, isNewImport, isLoading: true });
    // Initialize form with defaults from movie object while fetching
    setRevenueForm({
      title: movie.title,
      content: movie.overview,
      image_url: `${IMAGE_BASE_URL}${movie.poster_path}`,
      video_key: '',
      release_date: movie.release_date,
      rating: movie.vote_average?.toString(),
      day: '',
      amount: '',
      data: [],
      published: false // Default to false for new imports
    });
    
    try {
      // 1. Fetch existing post from DB (if not explicitly a new import, though we check anyway)
      const postResult = await getMoviePostByTmdbId(movie.id.toString());
      
      // 2. Fetch full details from TMDB (for video_key, revenue, etc.)
      const fullMovie = await fetchMovieDetailsAction(movie.id);
      
      // Extract Video Key (Trailer)
      const video = fullMovie?.videos?.results?.find(v => v.site === 'YouTube' && v.type === 'Trailer') 
                   || fullMovie?.videos?.results?.find(v => v.site === 'YouTube');
      const videoKey = video ? video.key : '';

      let post = null;
      let formData = {
        title: fullMovie.title || movie.title,
        content: fullMovie.overview || movie.overview,
        image_url: `${IMAGE_BASE_URL}${fullMovie.poster_path || movie.poster_path}`,
        video_key: videoKey,
        release_date: fullMovie.release_date || movie.release_date,
        rating: fullMovie.vote_average?.toString() || movie.vote_average?.toString(),
        day: '', 
        amount: '', 
        data: [],
        published: false // Default to false
      };

      if (postResult.success && postResult.data) {
        post = postResult.data;
        formData = {
          title: post.title,
          content: post.content,
          image_url: post.image_url,
          video_key: post.video_key,
          release_date: post.release_date,
          rating: post.rating,
          day: '',
          amount: '',
          data: sortBoxOfficeRows(post.box_office_data),
          published: post.published // Use existing status
        };
      }

      setRevenueModal({ 
        isOpen: true, 
        movie: { ...movie, ...fullMovie, video_key: videoKey }, 
        post,
        isNewImport,
        isLoading: false
      });
      
      setRevenueForm(formData);
    } catch (error) {
      console.error('Failed to open revenue modal', error);
      setRevenueModal(prev => ({ ...prev, isLoading: false }));
    }
  };

  const closeRevenueModal = () => {
    setRevenueModal({ isOpen: false, movie: null, post: null, isNewImport: false, isLoading: false });
  };

  const addRevenueRow = () => {
    if (!revenueForm.day || !revenueForm.amount) return;
    setRevenueForm(prev => ({
      ...prev,
      data: sortBoxOfficeRows([...prev.data, { day: prev.day, amount: prev.amount }]),
      day: '',
      amount: ''
    }));
  };

  const removeRevenueRow = (index) => {
    setRevenueForm(prev => ({
      ...prev,
      data: prev.data.filter((_, i) => i !== index)
    }));
  };

  const saveRevenue = async () => {
    setSavingRevenue(true);
    const { movie, post, isNewImport } = revenueModal;
    
    // Prepare payload
    const payload = {
      tmdb_id: movie.id.toString(),
      title: revenueForm.title,
      content: revenueForm.content,
      image_url: revenueForm.image_url,
      video_key: revenueForm.video_key,
      release_date: revenueForm.release_date,
      rating: revenueForm.rating,
      box_office_data: sortBoxOfficeRows(revenueForm.data),
      published: revenueForm.published
    };

    const result = await createOrUpdateMoviePost(payload);

    if (result.success) {
      if (isNewImport) {
        // Also add to trending if this was an import flow
        const trendingResult = await addCustomTrending(movie.id.toString(), activeCategory);
        if (trendingResult.success) {
          fetchCurrentMovies();
        } else {
          alert('Post created but failed to add to trending: ' + trendingResult.message);
        }
      }
      setSavingRevenue(false);
      closeRevenueModal();
      // Optionally show success toast
    } else {
      setSavingRevenue(false);
      alert('Failed to save: ' + result.message);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="bg-white/[0.03] border border-white/10 p-5 md:p-6 shadow">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <h2 className="text-2xl md:text-3xl tracking-tight">Trending Manager</h2>
            <p className="text-sm text-muted mt-1">Build a custom Trending list and auto-create a News post for each movie.</p>
          </div>
          <div className="text-xs font-semibold text-ivory/80">
            Category: <span className="text-ivory">{CATEGORIES.find(c => c.id === activeCategory).label}</span>
          </div>
        </div>
      </div>

      <details className="border border-white/10 bg-white/[0.02]">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-ivory [&::-webkit-details-marker]:hidden">
          How trending works
        </summary>
        <ol className="list-inside list-decimal space-y-2 border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-muted">
          <li>Pick a category, then add movies from the right-hand panel to build that list.</li>
          <li>Added movies appear on the homepage immediately; no publish step is needed for the list itself.</li>
          <li>Press Edit post on a movie to manage its news post and box-office rows.</li>
          <li>Box-office rows sort themselves by day number, so enter them in any order.</li>
        </ol>
      </details>

      {/* Category Selector */}
      <div className="flex flex-wrap gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            disabled={loading}
            className={`border px-4 py-2 text-sm font-semibold transition-colors ${
              activeCategory === cat.id
                ? 'border-gold/40 bg-gold/10 text-gold'
                : 'border-white/15 text-white/50 hover:border-white/30 hover:text-ivory'
            } ${(loading) ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="relative transition-opacity duration-300">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Current Custom List */}
          <div className="bg-white/[0.04] p-6 border border-white/10">
            <h3 className="text-xl mb-4 flex items-center gap-2">
              <span className="text-gold">★</span> Current Custom List
              <span className="text-sm font-normal text-muted ml-auto">
                {currentMovies.length} movies
              </span>
            </h3>
          
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {currentMovies.length > 0 ? (
                currentMovies.map((movie) => (
                  <div key={movie.id} className="flex gap-4 bg-white/[0.02] p-3 border border-white/10 items-start">
                    <div className="relative w-16 h-24 flex-shrink-0">
                      {movie.poster_path && (
                        <Image
                          src={`${IMAGE_BASE_URL}${movie.poster_path}`}
                          alt={movie.title}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm truncate">{movie.title}</h3>
                      <p className="text-xs text-muted mb-2">{movie.release_date?.split('-')[0]}</p>
                      
                      <button 
                        onClick={() => openRevenueModal(movie)}
                        className="text-xs bg-gold hover:bg-amber-300 text-ink px-2 py-1 flex items-center gap-1"
                      >
                        <span>Edit post</span>
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemove(movie.id)}
                      className="text-red-400 hover:text-red-300 p-2"
                      title="Remove from trending"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted border border-dashed border-white/10">
                  <p>No custom movies set.</p>
                  <p className="text-sm mt-2">The homepage will automatically show the latest released movies for this category.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Add New Movies */}
        <div className="bg-white/[0.04] p-6 border border-white/10">
          <h2 className="text-xl mb-4">Add Movies to Trending</h2>
          
          <div className="mb-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title..."
              className="w-full bg-white/[0.03] border border-white/10 px-4 py-2 text-ivory focus:outline-none focus:border-gold/70"
            />
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {searchLoading ? (
              <div className="text-center py-8">Searching...</div>
            ) : searchQuery.trim() ? (
              searchResults.length > 0 ? (
                searchResults.map((movie) => (
                  <MovieResultItem 
                    key={movie.id} 
                    movie={movie} 
                    isAdded={currentMovies.some(m => m.id === movie.id)}
                    isImporting={importingId === movie.id}
                    onAdd={() => handleAdd(movie)}
                  />
                ))
              ) : (
                <div className="text-center py-8 text-muted">No results found.</div>
              )
            ) : (
              // Suggestions View
              <div>
                <h3 className="text-sm font-bold text-muted mb-3 uppercase tracking-wider">Latest Suggestions</h3>
                {suggestionsLoading ? (
                  <div className="text-center py-4 text-xs text-muted">Loading suggestions...</div>
                ) : suggestions.length > 0 ? (
                  suggestions.map((movie) => (
                    <MovieResultItem 
                      key={movie.id} 
                      movie={movie} 
                      isAdded={currentMovies.some(m => m.id === movie.id)}
                      isImporting={importingId === movie.id}
                      onAdd={() => handleAdd(movie)}
                    />
                  ))
                ) : (
                  <p className="py-6 text-sm text-muted">No suggestions right now. Use the search field above.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Revenue Modal */}
      {revenueModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-surface w-full max-w-lg border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-ink/60 shrink-0">
              <h3 className="text-lg">
                {revenueModal.isNewImport ? 'Import New Movie' : `Manage Post: ${revenueModal.movie?.title}`}
              </h3>
              <button
                onClick={closeRevenueModal}
                aria-label="Close"
                className="text-muted hover:text-ivory"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              {revenueModal.isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin h-8 w-8 rounded-full border-2 border-white/15 border-t-gold"></div>
                  <span className="ml-3 text-ivory/80">Fetching details...</span>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    <h4 className="text-xs text-muted uppercase font-bold border-b border-white/10 pb-2">
                      Create Post for: {revenueForm.title}
                    </h4>

                    {/* Title */}
                    <div>
                      <label className="block text-xs text-muted mb-1">Title</label>
                      <input
                        type="text"
                        value={revenueForm.title}
                        onChange={(e) => setRevenueForm({...revenueForm, title: e.target.value})}
                        className="w-full bg-white/[0.02] border border-white/15 px-3 py-2 text-ivory focus:border-gold/70 focus:outline-none"
                      />
                    </div>

                    {/* Published Checkbox */}
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="published"
                        checked={revenueForm.published}
                        onChange={(e) => setRevenueForm({...revenueForm, published: e.target.checked})}
                        className="h-4 w-4 accent-gold"
                      />
                      <label htmlFor="published" className="text-sm text-ivory/80 select-none">
                        Publish to Latest News
                      </label>
                    </div>

                    {/* Overview / Content */}
                    <div>
                      <label className="block text-xs text-muted mb-1">Overview / Content</label>
                      <textarea
                        rows={4}
                        value={revenueForm.content}
                        onChange={(e) => setRevenueForm({...revenueForm, content: e.target.value})}
                        className="w-full bg-white/[0.02] border border-white/15 px-3 py-2 text-ivory focus:border-gold/70 focus:outline-none text-sm"
                      />
                    </div>

                    {/* Image URL */}
                    <div>
                      <label className="block text-xs text-muted mb-1">Image URL</label>
                      <input
                        type="text"
                        value={revenueForm.image_url}
                        onChange={(e) => setRevenueForm({...revenueForm, image_url: e.target.value})}
                        placeholder="https://..."
                        className="w-full bg-white/[0.02] border border-white/15 px-3 py-2 text-ivory focus:border-gold/70 focus:outline-none mb-2"
                      />
                      {revenueForm.image_url && (
                        <div className="relative w-full h-48 overflow-hidden border border-white/10">
                          <Image 
                            src={revenueForm.image_url} 
                            alt="Preview" 
                            fill 
                            className="object-cover" 
                          />
                        </div>
                      )}
                    </div>

                    {/* Video Key & Rating */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-muted mb-1">Video Key (YouTube)</label>
                        <input
                          type="text"
                          value={revenueForm.video_key}
                          onChange={(e) => setRevenueForm({...revenueForm, video_key: e.target.value})}
                          placeholder="Ex: d9MyqW3xTuY"
                          className="w-full bg-white/[0.02] border border-white/15 px-3 py-2 text-ivory focus:border-gold/70 focus:outline-none font-mono text-sm"
                        />
                      </div>
                      <div>
                         <label className="block text-xs text-muted mb-1">Rating</label>
                         <input
                           type="text"
                           value={revenueForm.rating}
                           onChange={(e) => setRevenueForm({...revenueForm, rating: e.target.value})}
                           placeholder="Ex: 7.5"
                           className="w-full bg-white/[0.02] border border-white/15 px-3 py-2 text-ivory focus:border-gold/70 focus:outline-none"
                         />
                      </div>
                    </div>

                    {/* Release Date */}
                    <div>
                      <label className="block text-xs text-muted mb-1">Release Date</label>
                      <input
                        type="date"
                        value={revenueForm.release_date}
                        onChange={(e) => setRevenueForm({...revenueForm, release_date: e.target.value})}
                        className="w-full bg-white/[0.02] border border-white/15 px-3 py-2 text-ivory focus:border-gold/70 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Revenue Section */}
                  <div className="bg-white/[0.02] p-4 border border-white/10">
                    <label className="block text-xs text-muted uppercase font-bold mb-3">Box Office Collection</label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        placeholder="Day (e.g. Day 1)"
                        value={revenueForm.day}
                        onChange={e => setRevenueForm({...revenueForm, day: e.target.value})}
                        className="min-w-0 flex-1 bg-white/[0.04] border border-white/15 px-3 py-1 text-sm text-ivory focus:border-gold/70 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Amount (e.g. 15 Cr)"
                        value={revenueForm.amount}
                        onChange={e => setRevenueForm({...revenueForm, amount: e.target.value})}
                        className="min-w-0 flex-1 bg-white/[0.04] border border-white/15 px-3 py-1 text-sm text-ivory focus:border-gold/70 focus:outline-none"
                      />
                      <button 
                        onClick={addRevenueRow}
                        disabled={!revenueForm.day || !revenueForm.amount}
                        className="bg-gold hover:bg-amber-300 text-ink px-3 py-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Revenue History Table */}
                    <div className="bg-white/[0.04] border border-white/10 overflow-hidden">
                      {revenueForm.data.length > 0 ? (
                        <table className="w-full text-sm">
                          <tbody className="divide-y divide-white/10">
                            {revenueForm.data.map((row, idx) => (
                              <tr key={idx}>
                                <td className="p-2 text-ivory/80">{row.day}</td>
                                <td className="p-2 font-mono text-gold">{row.amount}</td>
                                <td className="p-2 text-center w-8">
                                  <button 
                                    onClick={() => removeRevenueRow(idx)}
                                    className="text-red-400 hover:text-red-300"
                                  >
                                    ×
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="p-3 text-center text-xs text-muted italic">
                          No data added yet
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                     <span className="text-xs leading-relaxed text-ivory/35">
                       Rows are saved sorted by day number.
                     </span>
                     <button
                        onClick={saveRevenue}
                        disabled={savingRevenue}
                        className={`px-6 py-2 font-semibold transition-colors ${
                          savingRevenue 
                            ? 'bg-white/[0.08] text-muted cursor-not-allowed' 
                            : 'bg-gold hover:bg-amber-300 text-ink'
                        }`}
                      >
                        {savingRevenue ? 'Saving...' : (revenueModal.isNewImport ? 'Publish Movie Post' : 'Save Changes')}
                      </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper Component for List Items
function MovieResultItem({ movie, isAdded, isImporting, onAdd }) {
  return (
    <div className="flex gap-4 bg-white/[0.02] p-3 border border-white/10 items-center">
      <div className="relative h-[72px] w-12 flex-shrink-0 bg-white/[0.04]">
        {movie.poster_path ? (
          <Image
            src={`${IMAGE_BASE_URL}${movie.poster_path}`}
            alt={movie.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-muted">No Image</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-sm truncate">{movie.title}</h3>
        <p className="text-xs text-muted">
          {movie.release_date?.split('-')[0]} • ★ {movie.vote_average?.toFixed(1)}
        </p>
      </div>
      <button
        onClick={onAdd}
        disabled={isAdded || isImporting}
        className={`px-3 py-1  text-xs font-bold flex items-center gap-2 ${
          isAdded 
            ? 'bg-white/[0.06] text-muted cursor-not-allowed' 
            : 'bg-gold hover:bg-amber-300 text-ink'
        }`}
      >
        {isImporting && <div className="animate-spin h-3 w-3 rounded-full border border-white/15 border-t-gold"></div>}
        {isAdded ? 'Added' : (isImporting ? 'Importing...' : 'Add & Import')}
      </button>
    </div>
  );
}
