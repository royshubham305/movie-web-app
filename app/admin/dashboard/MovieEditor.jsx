'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ExternalLink, Loader2, Plus, Trash2, X } from 'lucide-react';
import { getMoviePosts, updateMoviePost, deleteMoviePost, getAllCustomLists } from '@/app/actions/admin';
import { sortBoxOfficeRows } from '@/lib/boxoffice';

const FILTERS = [
  { id: 'all', label: 'All pages' },
  { id: 'published', label: 'Published' },
  { id: 'trending', label: 'Trending' },
  { id: 'popular', label: 'Popular' },
  { id: 'draft', label: 'Drafts' },
];

const INPUT =
  'h-10 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none transition-colors placeholder:text-white/45 focus:border-gold/70';
const LABEL = 'mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-white/55';
const HINT = 'mt-1.5 text-xs leading-relaxed text-white/35';

export default function MovieEditor() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [filter, setFilter] = useState('all');
  const [customLists, setCustomLists] = useState({ trending: [], popular: [] });

  const [formData, setFormData] = useState({
    id: '',
    title: '',
    content: '',
    image_url: '',
    video_key: '',
    release_date: '',
    rating: '',
    box_office_data: [],
    published: false,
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
    const [postsResult, listsResult] = await Promise.all([getMoviePosts(), getAllCustomLists()]);

    if (postsResult.success) {
      setPosts(postsResult.data);
    } else {
      setMessage({ type: 'error', text: postsResult.error });
    }

    if (listsResult.success) {
      setCustomLists({ trending: listsResult.trending, popular: listsResult.popular });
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
      box_office_data: sortBoxOfficeRows(post.box_office_data || []),
      published: post.published !== false,
    });
    setMessage(null);
  }

  function addBoxOfficeRow() {
    if (!boxDay.trim() || !boxAmount.trim()) return;
    setFormData((prev) => ({
      ...prev,
      box_office_data: sortBoxOfficeRows([
        ...prev.box_office_data,
        { day: boxDay.trim(), amount: boxAmount.trim() },
      ]),
    }));
    setBoxDay('');
    setBoxAmount('');
  }

  function removeBoxOfficeRow(index) {
    setFormData((prev) => ({
      ...prev,
      box_office_data: prev.box_office_data.filter((_, i) => i !== index),
    }));
  }

  async function handleUpdate() {
    setSaving(true);
    setMessage(null);

    const rows = sortBoxOfficeRows(formData.box_office_data);
    const data = new FormData();
    data.append('id', formData.id);
    data.append('title', formData.title);
    data.append('content', formData.content);
    data.append('image_url', formData.image_url);
    data.append('video_key', formData.video_key);
    data.append('release_date', formData.release_date);
    data.append('rating', formData.rating);
    data.append('box_office_data', JSON.stringify(rows));
    data.append('published', formData.published);

    const result = await updateMoviePost(null, data);
    setSaving(false);

    if (result.type === 'success') {
      const saved = { ...formData, box_office_data: rows };
      setSelectedPost((current) => ({ ...current, ...saved }));
      setFormData(saved);
      // Update in place so the list keeps its order and scroll position.
      setPosts((current) => current.map((post) => (post.id === saved.id ? { ...post, ...saved } : post)));
      setMessage({ type: 'success', text: result.message });
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this movie page? This cannot be undone.')) return;

    setDeleting(true);
    const result = await deleteMoviePost(formData.id);
    setDeleting(false);

    if (result.success) {
      setPosts((current) => current.filter((post) => post.id !== formData.id));
      setSelectedPost(null);
      setMessage(null);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  }

  async function handleDeleteFromList(event, postId) {
    event.stopPropagation();
    if (!confirm('Delete this movie page? This cannot be undone.')) return;

    const result = await deleteMoviePost(postId);
    if (result.success) {
      setPosts((current) => current.filter((post) => post.id !== postId));
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  }

  if (selectedPost) {
    return (
      <div className="text-ivory">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <button
            type="button"
            onClick={() => {
              setSelectedPost(null);
              setMessage(null);
            }}
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ivory"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to pages
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`/movie/${selectedPost.tmdb_id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-xs font-semibold text-ivory transition-colors hover:border-white/35"
            >
              View live page
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 border border-red-400/30 px-3 py-2 text-xs font-semibold text-red-300 transition-colors hover:border-red-400/60 hover:bg-red-950/20 disabled:opacity-50"
            >
              <Trash2 size={13} aria-hidden="true" />
              {deleting ? 'Deleting…' : 'Delete page'}
            </button>
          </div>
        </div>

        <h2 className="mb-1 text-2xl leading-tight text-ivory md:text-3xl">Edit movie page</h2>
        <p className="mb-6 text-sm text-muted">{formData.title}</p>

        {message && (
          <p
            role="status"
            className={`mb-6 border px-4 py-3 text-sm font-medium ${
              message.type === 'success'
                ? 'border-emerald-400/25 bg-emerald-950/20 text-emerald-200'
                : 'border-red-400/25 bg-red-950/20 text-red-200'
            }`}
          >
            {message.text}
          </p>
        )}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            <div>
              <label htmlFor="movie-title" className={LABEL}>
                Title
              </label>
              <input
                id="movie-title"
                value={formData.title}
                onChange={(event) => setFormData({ ...formData, title: event.target.value })}
                className={INPUT}
              />
            </div>

            <div>
              <label htmlFor="movie-overview" className={LABEL}>
                Overview
              </label>
              <textarea
                id="movie-overview"
                value={formData.content}
                onChange={(event) => setFormData({ ...formData, content: event.target.value })}
                rows={7}
                className="w-full border border-white/15 bg-white/[0.04] p-3 text-sm leading-relaxed text-ivory outline-none transition-colors focus:border-gold/70"
              />
              <p className={HINT}>Shown on the film page and in news cards.</p>
            </div>

            <div>
              <label htmlFor="movie-image" className={LABEL}>
                Poster image URL
              </label>
              <input
                id="movie-image"
                value={formData.image_url}
                onChange={(event) => setFormData({ ...formData, image_url: event.target.value })}
                placeholder="https://image.tmdb.org/t/p/original/…"
                className={INPUT}
              />
              <p className={HINT}>Use a full https link, or a TMDB path starting with a slash.</p>
            </div>

            <div>
              <label htmlFor="movie-video" className={LABEL}>
                YouTube trailer key
              </label>
              <input
                id="movie-video"
                value={formData.video_key}
                onChange={(event) => setFormData({ ...formData, video_key: event.target.value })}
                placeholder="dQw4w9WgXcQ"
                className={`${INPUT} font-mono`}
              />
              <p className={HINT}>The ID only — the part after v= in the YouTube link.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="movie-release" className={LABEL}>
                  Release date
                </label>
                <input
                  id="movie-release"
                  type="date"
                  value={formData.release_date}
                  onChange={(event) => setFormData({ ...formData, release_date: event.target.value })}
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="movie-rating" className={LABEL}>
                  Rating
                </label>
                <input
                  id="movie-rating"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={formData.rating}
                  onChange={(event) => setFormData({ ...formData, rating: event.target.value })}
                  className={INPUT}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <section className="border border-white/10 p-4">
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <h3 className="text-base text-ivory">Box office collection</h3>
                <span className="text-[11px] uppercase tracking-[0.14em] text-white/55">
                  Ordered by day
                </span>
              </div>

              <div className="mb-4 flex gap-2">
                <input
                  value={boxDay}
                  onChange={(event) => setBoxDay(event.target.value)}
                  placeholder="Day 1"
                  aria-label="Day"
                  className={INPUT}
                />
                <input
                  value={boxAmount}
                  onChange={(event) => setBoxAmount(event.target.value)}
                  placeholder="12.5 Cr"
                  aria-label="Amount"
                  className={INPUT}
                />
                <button
                  type="button"
                  onClick={addBoxOfficeRow}
                  disabled={!boxDay.trim() || !boxAmount.trim()}
                  aria-label="Add daily figure"
                  className="grid h-10 w-10 shrink-0 place-items-center bg-gold text-ink transition-colors hover:bg-amber-300 disabled:opacity-40"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto border-t border-white/10">
                {formData.box_office_data.length > 0 ? (
                  formData.box_office_data.map((row, index) => (
                    <div
                      key={`${row.day}-${index}`}
                      className="flex items-center justify-between gap-3 border-b border-white/10 py-2.5 text-sm"
                    >
                      <span className="text-white/45">{row.day}</span>
                      <span className="numeric flex-1 text-right font-semibold text-ivory">
                        {row.amount}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeBoxOfficeRow(index)}
                        aria-label={`Remove ${row.day}`}
                        className="text-white/30 transition-colors hover:text-red-300"
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-muted">No daily figures yet.</p>
                )}
              </div>

              <p className={HINT}>Rows are sorted by day number automatically when saved.</p>
            </section>

            {formData.image_url && (
              <div className="relative aspect-[16/9] w-full overflow-hidden border border-white/10 bg-raised">
                <Image src={formData.image_url} alt="Poster preview" fill sizes="(max-width: 1024px) 100vw, 480px" className="object-cover" />
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-3 border border-white/10 p-3 text-sm text-ivory/85">
              <input
                type="checkbox"
                checked={formData.published}
                onChange={(event) => setFormData({ ...formData, published: event.target.checked })}
                className="h-4 w-4 accent-gold"
              />
              Publish to Latest News
            </label>

            <button
              type="button"
              onClick={handleUpdate}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 bg-gold py-3 text-sm font-bold text-ink transition-colors hover:bg-amber-300 disabled:opacity-50"
            >
              {saving && <Loader2 size={15} aria-hidden="true" className="animate-spin" />}
              {saving ? 'Saving changes…' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredPosts = posts.filter((post) => {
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
    <div className="text-ivory">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl text-ivory md:text-3xl">Movie pages</h2>
          <p className="mt-1 text-sm text-muted">Pick a page to edit its copy, artwork, and box office.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="page-filter" className="sr-only">
            Filter pages
          </label>
          <select
            id="page-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="h-10 border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none focus:border-gold/70"
          >
            {FILTERS.map((option) => (
              <option key={option.id} value={option.id} className="bg-ink">
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadPosts}
            className="inline-flex h-10 items-center gap-2 border border-white/15 px-4 text-sm font-semibold text-ivory transition-colors hover:border-white/35"
          >
            {loading ? <Loader2 size={14} aria-hidden="true" className="animate-spin" /> : null}
            Refresh
          </button>
        </div>
      </div>

      <details className="mb-6 border border-white/10 bg-white/[0.02]">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-ivory [&::-webkit-details-marker]:hidden">
          How to edit a page
        </summary>
        <ol className="list-inside list-decimal space-y-2 border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-muted">
          <li>Open a page from the list below, change any field, then choose Save changes.</li>
          <li>Add box-office entries as a day and an amount. They are sorted by day number for you.</li>
          <li>Use the poster URL for artwork and the YouTube key (not the full link) for the trailer.</li>
          <li>Untick Publish to Latest News to keep a page out of the news feed.</li>
        </ol>
      </details>

      {message && (
        <p role="status" className="mb-6 border border-red-400/25 bg-red-950/20 px-4 py-3 text-sm text-red-200">
          {message.text}
        </p>
      )}

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex animate-pulse gap-4 border border-white/10 p-3" aria-hidden="true">
              <div className="h-24 w-16 bg-white/[0.05]" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 w-3/4 bg-white/[0.06]" />
                <div className="h-3 w-1/2 bg-white/[0.04]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredPosts.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredPosts.map((post) => {
            const tmdbId = post.tmdb_id?.toString();
            const isTrending = customLists.trending.includes(tmdbId);
            const isPopular = customLists.popular.includes(tmdbId);

            return (
              <div
                key={post.id}
                className="group relative flex gap-4 border border-white/10 bg-white/[0.02] p-3 transition-colors hover:border-gold/40"
              >
                <button
                  type="button"
                  onClick={() => handleSelectPost(post)}
                  className="flex flex-1 gap-4 text-left outline-offset-2 focus-visible:outline"
                >
                  <div className="relative h-24 w-16 shrink-0 overflow-hidden border border-white/10 bg-raised">
                    {post.image_url ? (
                      <Image
                        src={post.image_url}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="grid h-full place-items-center p-1 text-center text-[10px] text-muted">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base text-ivory transition-colors group-hover:text-gold">
                      {post.title}
                    </h3>
                    <p className="numeric mt-1 text-xs text-white/35">
                      {post.release_date || 'No release date'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`border px-1.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                          post.published
                            ? 'border-emerald-400/25 text-emerald-300'
                            : 'border-white/15 text-muted'
                        }`}
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                      {isTrending && (
                        <span className="border border-gold/30 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-gold">
                          Trending
                        </span>
                      )}
                      {isPopular && (
                        <span className="border border-white/15 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-white/50">
                          Popular
                        </span>
                      )}
                      <span className="numeric text-[10px] text-white/35">★ {post.rating || '—'}</span>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={(event) => handleDeleteFromList(event, post.id)}
                  aria-label={`Delete ${post.title}`}
                  className="absolute right-2 top-2 grid h-7 w-7 place-items-center text-white/25 opacity-0 transition-opacity hover:text-red-300 focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border border-white/10 px-6 py-14 text-center">
          <p className="text-lg text-ivory">
            {filter === 'all' ? 'No movie pages yet.' : `No ${filter} pages found.`}
          </p>
          <p className="mt-2 text-sm text-muted">
            {filter === 'all' ? 'Import films from the Import films tab to create one.' : 'Try another filter.'}
          </p>
        </div>
      )}
    </div>
  );
}
