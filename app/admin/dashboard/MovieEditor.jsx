'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { getMoviePosts, updateMoviePost, deleteMoviePost, getAllCustomLists } from '@/app/actions/admin';

export default function MovieEditor() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'published', 'trending', 'popular', 'draft'
  const [customLists, setCustomLists] = useState({ trending: [], popular: [] });
  
  // Form State
  const [formData, setFormData] = useState({
    id: '',
    title: '',
    content: '',
    image_url: '',
    video_key: '',
    release_date: '',
    rating: '',
    box_office_data: [],
    published: false
  });

  const [boxDay, setBoxDay] = useState('');
  const [boxAmount, setBoxAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    setLoading(true);
    const [postsResult, listsResult] = await Promise.all([
      getMoviePosts(),
      getAllCustomLists()
    ]);

    if (postsResult.success) {
      setPosts(postsResult.data);
    } else {
      console.error(postsResult.error);
    }

    if (listsResult.success) {
      setCustomLists({ 
        trending: listsResult.trending, 
        popular: listsResult.popular 
      });
    }

    setLoading(false);
  }

  function handleSelectPost(post) {
    setSelectedPost(post);
    setFormData({
      id: post.id,
      title: post.title,
      content: post.content || '',
      image_url: post.image_url || '',
      video_key: post.video_key || '',
      release_date: post.release_date || '',
      rating: post.rating || '',
      box_office_data: post.box_office_data || [],
      published: post.published !== false // Default to true if undefined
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

  async function handleUpdate() {
    setSaving(true);
    setMessage(null);

    const data = new FormData();
    data.append('id', formData.id);
    data.append('title', formData.title);
    data.append('content', formData.content);
    data.append('image_url', formData.image_url);
    data.append('video_key', formData.video_key);
    data.append('release_date', formData.release_date);
    data.append('rating', formData.rating);
    data.append('box_office_data', JSON.stringify(formData.box_office_data));
    data.append('published', formData.published);

    const result = await updateMoviePost(null, data);
    
    setSaving(false);
    if (result.type === 'success') {
      setMessage({ type: 'success', text: result.message });
      loadPosts(); // Refresh list
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this movie post? This cannot be undone.')) return;
    
    setDeleting(true);
    const result = await deleteMoviePost(formData.id);
    setDeleting(false);
    
    if (result.success) {
      setSelectedPost(null); // Return to list
      loadPosts(); // Refresh list
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  }

  async function handleDeleteFromList(e, postId) {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this movie post?')) return;
    
    setLoading(true); // Show loading state on list
    const result = await deleteMoviePost(postId);
    
    if (result.success) {
      loadPosts();
    } else {
      alert(result.message);
      setLoading(false);
    }
  }

  if (selectedPost) {
    return (
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={() => setSelectedPost(null)}
            className="text-sm text-gray-400 hover:text-white"
          >
            ← Back to List
          </button>
          <div className="flex gap-2">
            <button 
              onClick={handleDelete}
              disabled={deleting}
              className="text-sm bg-red-600 px-3 py-1 rounded hover:bg-red-500 text-white disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete Page'}
            </button>
            <a 
              href={`/movie/${selectedPost.tmdb_id}`} 
              target="_blank"
              className="text-sm bg-blue-600 px-3 py-1 rounded hover:bg-blue-500"
            >
              View Live Page ↗
            </a>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-6">Edit Movie Page: {formData.title}</h2>
        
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
                className="w-5 h-5 rounded border-slate-600 bg-slate-800 text-blue-600 focus:ring-blue-500 focus:ring-offset-slate-900"
              />
              <label htmlFor="published" className="text-sm font-medium text-gray-300 cursor-pointer select-none">
                Publish to Latest News
              </label>
            </div>

            <button 
              onClick={handleUpdate}
              disabled={saving}
              className="w-full bg-blue-600 py-3 rounded font-bold hover:bg-blue-500 disabled:opacity-50 text-white"
            >
              {saving ? 'Updating Page...' : 'Update Movie Page'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredPosts = posts.filter(post => {
    const tmdbId = post.tmdb_id?.toString();
    const isTrending = customLists.trending.includes(tmdbId);
    const isPopular = customLists.popular.includes(tmdbId);

    if (filter === 'published') return post.published === true;
    if (filter === 'trending') return isTrending;
    if (filter === 'popular') return isPopular;
    if (filter === 'draft') return post.published === false && !isTrending && !isPopular;
    return true;
  });

  return (
    <div className="text-white">
      <h2 className="text-xl font-bold mb-6 flex justify-between items-center">
        <span>Edit Existing Movie Pages</span>
        <div className="flex gap-3">
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-700 text-white text-sm rounded px-3 py-1 border border-slate-600 focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Pages</option>
            <option value="published">Published (News)</option>
            <option value="trending">Trending (Custom)</option>
            <option value="popular">Popular (Custom)</option>
            <option value="draft">Other Drafts</option>
          </select>
          <button 
            onClick={loadPosts} 
            className="text-sm bg-slate-700 px-3 py-1 rounded hover:bg-slate-600"
          >
            Refresh
          </button>
        </div>
      </h2>
      
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading movies...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPosts.length > 0 ? filteredPosts.map(post => (
            <div 
              key={post.id} 
              className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex gap-4 cursor-pointer hover:bg-slate-700 transition relative group"
              onClick={() => handleSelectPost(post)}
            >
              <button
                onClick={(e) => handleDeleteFromList(e, post.id)}
                className="absolute top-2 right-2 bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-500"
                title="Delete Post"
              >
                ×
              </button>
              <div className="relative w-20 h-28 flex-shrink-0 bg-slate-900 rounded overflow-hidden">
                {post.image_url ? (
                  <Image 
                    src={post.image_url}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">No Image</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white mb-1 truncate">{post.title}</h3>
                <p className="text-xs text-gray-400 mb-2">
                  Released: {post.release_date || 'N/A'}
                </p>
                <div className="flex gap-2 flex-wrap">
                  <span className={`text-xs px-2 py-1 rounded ${post.published ? 'bg-green-900 text-green-300' : 'bg-gray-700 text-gray-300'}`}>
                    {post.published ? 'Published' : 'Draft'}
                  </span>
                  {customLists.trending.includes(post.tmdb_id?.toString()) && (
                    <span className="text-xs px-2 py-1 rounded bg-purple-900 text-purple-300">Trending</span>
                  )}
                  {customLists.popular.includes(post.tmdb_id?.toString()) && (
                    <span className="text-xs px-2 py-1 rounded bg-blue-900 text-blue-300">Popular</span>
                  )}
                  <span className="text-xs bg-slate-900 px-2 py-1 rounded text-yellow-500">
                    ★ {post.rating || '-'}
                  </span>
                </div>
              </div>
            </div>
          )) : (
            <div className="col-span-full text-center text-gray-400 py-12 bg-slate-800 rounded">
                {filter === 'all' ? 'No movie pages found. Import some movies first!' : `No ${filter} pages found.`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
