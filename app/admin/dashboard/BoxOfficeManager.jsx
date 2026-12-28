'use client';

import { useState, useEffect } from 'react';
import { searchMoviesAction, fetchMovieDetailsAction } from '@/app/actions/tmdb';
import { 
  getMoviePosts, 
  createOrUpdateMoviePost,
  getMoviePostByTmdbId 
} from '@/app/actions/admin';
import { IMAGE_BASE_URL } from '@/lib/tmdb';
import { sortBoxOfficeRows } from '@/lib/boxoffice';
import Image from 'next/image';
import { Banknote, Plus, X } from 'lucide-react';

export default function BoxOfficeManager() {
  const [localMovies, setLocalMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    release_date: '',
    rating: '',
    video_key: '',
    content: '',
    image_url: '',
    day: '',
    amount: '',
    data: []
  });
  const [saving, setSaving] = useState(false);

  // TMDB Import State
  const [tmdbSearchQuery, setTmdbSearchQuery] = useState('');
  const [tmdbResults, setTmdbResults] = useState([]);
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [importingId, setImportingId] = useState(null);

  useEffect(() => {
    fetchLocalMovies();
  }, []);

  const fetchLocalMovies = async () => {
    setLoading(true);
    try {
      const result = await getMoviePosts();
      if (result.success) {
        setLocalMovies(result.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch movies', error);
    } finally {
      setLoading(false);
    }
  };

  // --- Modal & Form Handlers ---

  const openEditModal = (movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title,
      release_date: movie.release_date,
      rating: movie.rating,
      video_key: movie.video_key,
      content: movie.content,
      image_url: movie.image_url,
      day: '',
      amount: '',
      data: sortBoxOfficeRows(movie.box_office_data)
    });
    setModalOpen(true);
  };

  const openImportModal = async (tmdbMovie) => {
    setImportingId(tmdbMovie.id);
    try {
      // 1. Check if already exists locally
      const existing = await getMoviePostByTmdbId(tmdbMovie.id);
      if (existing.success && existing.data) {
        // Use existing data
        setImportingId(null);
        openEditModal(existing.data);
        return;
      }

      // 2. Fetch full details from TMDB
      const fullMovie = await fetchMovieDetailsAction(tmdbMovie.id);
      const videoKey = fullMovie.videos?.results?.find(v => v.type === 'Trailer')?.key || '';

      // 3. Prepare fresh form
      setEditingMovie({ 
        tmdb_id: tmdbMovie.id, 
        isNew: true,
        poster_path: tmdbMovie.poster_path // for display in modal if needed
      });
      
      setFormData({
        title: fullMovie.title || tmdbMovie.title,
        release_date: fullMovie.release_date || tmdbMovie.release_date,
        rating: fullMovie.vote_average?.toString() || tmdbMovie.vote_average?.toString(),
        video_key: videoKey,
        content: fullMovie.overview || tmdbMovie.overview,
        image_url: tmdbMovie.poster_path ? `${IMAGE_BASE_URL}${tmdbMovie.poster_path}` : '',
        day: '',
        amount: '',
        data: []
      });
      
      setModalOpen(true);
    } catch (error) {
      console.error('Import failed', error);
      alert('Failed to prepare import');
    } finally {
      setImportingId(null);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingMovie(null);
    setTmdbResults([]); // Clear search results to clean up UI
    setTmdbSearchQuery('');
  };

  const handleAddRow = () => {
    if (!formData.day || !formData.amount) return;
    setFormData(prev => ({
      ...prev,
      data: sortBoxOfficeRows([...prev.data, { day: prev.day, amount: prev.amount }]),
      day: '',
      amount: ''
    }));
  };

  const handleRemoveRow = (index) => {
    setFormData(prev => ({
      ...prev,
      data: prev.data.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        tmdb_id: editingMovie.tmdb_id,
        title: formData.title,
        content: formData.content,
        image_url: formData.image_url,
        video_key: formData.video_key,
        release_date: formData.release_date,
        rating: formData.rating,
        box_office_data: sortBoxOfficeRows(formData.data)
      };

      const result = await createOrUpdateMoviePost(payload);
      if (result.success) {
        // Refresh list
        await fetchLocalMovies();
        closeModal();
      } else {
        alert('Failed to save: ' + result.message);
      }
    } catch (error) {
      console.error('Save failed', error);
      alert('An error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCollection = async (movie) => {
    if (!confirm('Are you sure you want to delete the Box Office Collection for this movie? The movie post itself will remain.')) return;
    
    // Just update with empty data
    try {
      const payload = {
        tmdb_id: movie.tmdb_id,
        title: movie.title,
        content: movie.content,
        image_url: movie.image_url,
        video_key: movie.video_key,
        release_date: movie.release_date,
        rating: movie.rating,
        box_office_data: [] // Clear data
      };
      
      const result = await createOrUpdateMoviePost(payload);
      if (result.success) {
        fetchLocalMovies();
      } else {
        alert('Failed to delete collection: ' + result.message);
      }
    } catch (error) {
      console.error('Delete failed', error);
    }
  };

  // --- TMDB Search ---
  const handleTmdbSearch = async (e) => {
    e.preventDefault();
    if (!tmdbSearchQuery.trim()) return;
    
    setTmdbLoading(true);
    try {
      const data = await searchMoviesAction(tmdbSearchQuery);
      setTmdbResults(data?.results || []);
    } catch (error) {
      console.error('TMDB Search failed', error);
    } finally {
      setTmdbLoading(false);
    }
  };

  // Filter local movies
  const filteredLocalMovies = localMovies.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white/[0.03] border border-white/10 p-5 md:p-6 shadow">
        <h2 className="text-2xl md:text-3xl tracking-tight">Box Office Manager</h2>
        <p className="text-sm text-muted mt-1">
          Manage daily collections for your movies. Updates here reflect across Trending, Popular, and News sections (Custom Mode).
        </p>
      </div>

      <details className="border border-white/10 bg-white/[0.02]">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-ivory [&::-webkit-details-marker]:hidden">
          How box office works
        </summary>
        <ol className="list-inside list-decimal space-y-2 border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-muted">
          <li>Choose a movie on the left and press Edit to add its daily collections.</li>
          <li>Enter a day label and an amount, then press Add. Rows are sorted by the day number automatically.</li>
          <li>Clear removes every collection row but keeps the movie page itself.</li>
          <li>Use the panel on the right to search TMDB and start a new movie.</li>
        </ol>
      </details>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* LEFT: Existing Movies List */}
        <div className="bg-white/[0.04] p-6 border border-white/10">
          <h3 className="text-xl mb-4 flex items-center gap-2">
            <Banknote size={18} className="text-gold" aria-hidden="true" /> Manage Collections
          </h3>
          
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your movies..."
            className="w-full bg-white/[0.03] border border-white/10 px-4 py-2 text-ivory mb-4 focus:outline-none focus:border-gold/70"
          />

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {loading ? (
              <div className="text-center py-8">Loading movies...</div>
            ) : filteredLocalMovies.length > 0 ? (
              filteredLocalMovies.map(movie => {
                const hasData = movie.box_office_data && movie.box_office_data.length > 0;
                return (
                  <div key={movie.id} className="bg-white/[0.02] p-3 border border-white/10 flex gap-3 items-start group">
                    <div className="relative w-12 h-16 flex-shrink-0 bg-white/[0.04]">
                       {movie.image_url ? (
                        <Image
                          src={movie.image_url.startsWith('http') ? movie.image_url : `${IMAGE_BASE_URL}${movie.image_url}`}
                          alt={movie.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-ivory/25">No Img</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm truncate">{movie.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        {hasData ? (
                          <span className="text-xs bg-gold/10 text-gold px-1.5 py-0.5 border border-gold/25">
                            {movie.box_office_data.length} Records
                          </span>
                        ) : (
                          <span className="text-xs bg-white/[0.04] text-muted px-1.5 py-0.5">
                            No Data
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openEditModal(movie)}
                        className="text-xs bg-gold hover:bg-amber-300 text-ink px-3 py-1.5"
                      >
                        Edit
                      </button>
                      {hasData && (
                        <button 
                          onClick={() => handleDeleteCollection(movie)}
                          className="text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-400/30 px-3 py-1.5"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-muted">
                {searchQuery ? 'No movies match your search.' : 'No movies found in database.'}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Add New Movie (TMDB Search) */}
        <div className="bg-white/[0.04] p-6 border border-white/10">
          <h3 className="text-xl mb-4 flex items-center gap-2">
            <Plus size={18} className="text-gold" aria-hidden="true" /> Add New Movie
          </h3>
          <p className="text-sm text-muted mb-4">
            Search TMDB to import a movie and add Box Office data.
          </p>

          <form onSubmit={handleTmdbSearch} className="flex gap-2 mb-4">
            <input
              type="text"
              value={tmdbSearchQuery}
              onChange={(e) => setTmdbSearchQuery(e.target.value)}
              placeholder="Search TMDB..."
              className="flex-1 bg-white/[0.03] border border-white/10 px-4 py-2 text-ivory focus:outline-none focus:border-gold/70"
            />
            <button 
              type="submit"
              disabled={tmdbLoading}
              className="bg-gold hover:bg-amber-300 text-ink px-4 py-2 font-bold disabled:opacity-50"
            >
              {tmdbLoading ? '...' : 'Search'}
            </button>
          </form>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
            {tmdbResults.map(movie => (
              <div key={movie.id} className="bg-white/[0.02] p-3 border border-white/10 flex gap-3 items-center">
                 <div className="relative w-12 h-16 flex-shrink-0 bg-white/[0.04]">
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
                   <h4 className="font-bold text-sm truncate">{movie.title}</h4>
                   <p className="text-xs text-muted">{movie.release_date}</p>
                 </div>
                 <button
                   onClick={() => openImportModal(movie)}
                   disabled={importingId === movie.id}
                   className="text-xs bg-gold hover:bg-amber-300 text-ink px-3 py-1.5 disabled:opacity-50"
                 >
                   {importingId === movie.id ? 'Loading...' : 'Add'}
                 </button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Edit/Add Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-surface w-full max-w-2xl border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-white/10 flex justify-between items-center bg-ink/60">
              <h3 className="text-xl text-ivory">
                {editingMovie?.isNew ? 'Import & Add Collection' : 'Edit Collection Data'}
              </h3>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="text-muted hover:text-ivory transition-colors"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
              
              {/* Movie Info Summary */}
              <div className="flex gap-4 bg-white/[0.03] p-4 border border-white/10">
                 <div className="relative w-16 h-24 flex-shrink-0 bg-white/[0.04] overflow-hidden">
                    {formData.image_url && (
                      <Image
                        src={formData.image_url.startsWith('http') ? formData.image_url : `${IMAGE_BASE_URL}${formData.image_url}`}
                        alt={formData.title}
                        fill
                        className="object-cover"
                      />
                    )}
                 </div>
                 <div>
                   <h4 className="font-bold text-lg text-ivory">{formData.title}</h4>
                   <p className="text-sm text-muted line-clamp-2">{formData.content}</p>
                 </div>
              </div>

              {/* Box Office Editor */}
              <div>
                <h4 className="text-sm font-bold text-gold uppercase tracking-wider mb-3">Box Office Collection</h4>
                
                {/* Add Row */}
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder="Day (e.g., Day 1)"
                    value={formData.day}
                    onChange={(e) => setFormData(prev => ({ ...prev, day: e.target.value }))}
                    className="min-w-0 flex-1 bg-ink border border-white/10 px-3 py-2 text-sm text-ivory focus:border-gold/70 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Amount (e.g., 50 Cr)"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                    className="min-w-0 flex-1 bg-ink border border-white/10 px-3 py-2 text-sm text-ivory focus:border-gold/70 focus:outline-none"
                  />
                  <button 
                    onClick={handleAddRow}
                    className="bg-gold hover:bg-amber-300 text-ink px-4 py-2 text-sm font-bold"
                  >
                    Add
                  </button>
                </div>

                {/* Table */}
                <div className="bg-ink border border-white/10 overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white/[0.02] text-muted font-medium">
                      <tr>
                        <th className="px-4 py-2">Day</th>
                        <th className="px-4 py-2">Amount</th>
                        <th className="px-4 py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {formData.data.length > 0 ? (
                        formData.data.map((row, idx) => (
                          <tr key={idx} className="hover:bg-white/[0.03]">
                            <td className="px-4 py-2 text-ivory/80">{row.day}</td>
                            <td className="px-4 py-2 text-ivory font-mono">{row.amount}</td>
                            <td className="px-4 py-2 text-right">
                              <button 
                                onClick={() => handleRemoveRow(idx)}
                                aria-label={`Remove ${row.day}`}
                                className="text-red-400 hover:text-red-300"
                              >
                                <X size={14} aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="px-4 py-8 text-center text-muted italic">
                            No collection data added yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            <div className="p-5 border-t border-white/10 bg-ink/60 flex justify-end gap-3">
              <button 
                onClick={closeModal}
                className="px-4 py-2 text-ivory/80 hover:text-ivory hover:bg-white/[0.06] transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-gold hover:bg-amber-300 text-ink font-bold shadow-lg shadow-gold/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}