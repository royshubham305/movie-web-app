'use client';

import { useFormState } from 'react-dom';
import { useState } from 'react';
import { publishPost } from '@/app/actions/admin';
import { signOut } from '@/app/actions/auth';
import MovieImporter from './MovieImporter';
import MovieEditor from './MovieEditor';
import TrendingManager from './TrendingManager';
import PopularManager from './PopularManager';
import BoxOfficeManager from './BoxOfficeManager';
import { LogOut } from 'lucide-react';

const initialState = { message: '', type: '' };

const TABS = [
  { id: 'editor', label: 'Manage pages' },
  { id: 'import', label: 'Import films' },
  { id: 'featured', label: 'Trending' },
  { id: 'popular', label: 'Popular' },
  { id: 'box_office', label: 'Box office' },
  { id: 'news', label: 'Post news' },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('editor');
  const [postState, postAction] = useFormState(publishPost, initialState);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl text-ivory md:text-4xl">Admin dashboard</h1>
          <p className="mt-2 text-sm text-muted">Manage trending, popular, news, and site content.</p>
        </div>
        <form action={signOut}>
          <button className="inline-flex items-center gap-2 border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-300 transition-colors hover:border-red-400/60 hover:bg-red-950/20">
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>

      {postState.message && (
        <p
          role="status"
          className={`mb-6 border px-4 py-3 text-sm font-medium ${
            postState.type === 'error'
              ? 'border-red-400/25 bg-red-950/20 text-red-200'
              : 'border-emerald-400/25 bg-emerald-950/20 text-emerald-200'
          }`}
        >
          {postState.message}
        </p>
      )}

      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="mb-8 flex gap-6 overflow-x-auto border-b border-white/10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            onClick={(event) => {
              setActiveTab(tab.id);
              event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }}
            className={`-mb-px shrink-0 border-b-2 pb-3 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'border-gold text-ivory'
                : 'border-transparent text-white/50 hover:border-white/25 hover:text-ivory'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="grid grid-cols-1 gap-6"
      >
        {activeTab === 'editor' && <MovieEditor />}
        {activeTab === 'import' && <MovieImporter />}
        {activeTab === 'featured' && <TrendingManager />}
        {activeTab === 'popular' && <PopularManager />}
        {activeTab === 'box_office' && <BoxOfficeManager />}

        {activeTab === 'news' && (
          <div className="border border-white/10 p-6">
            <h2 className="text-xl text-ivory">Post news / update</h2>
            <p className="mb-5 mt-1 text-sm text-muted">
              Create a new update that appears in Latest News.
            </p>
            <form action={postAction} className="space-y-4">
              <input
                name="title"
                type="text"
                placeholder="Title"
                className="h-11 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none placeholder:text-white/50 focus:border-gold/70"
                required
              />
              <input
                name="image_url"
                type="text"
                placeholder="Image URL (optional)"
                className="h-11 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none placeholder:text-white/50 focus:border-gold/70"
              />
              <textarea
                name="content"
                placeholder="Write your update here…"
                className="h-64 w-full border border-white/15 bg-white/[0.04] p-3 text-sm text-ivory outline-none placeholder:text-white/50 focus:border-gold/70"
                required
              />
              <button className="w-full bg-gold py-3 text-sm font-bold text-ink transition-colors hover:bg-amber-300">
                Publish post
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
