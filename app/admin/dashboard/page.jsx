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
import YouTubeManager from './YouTubeManager';
import { TrendingLivePanel, WelcomePanel, AdminAccessPanel, CriticReviewPanel, CustomArticlePanel } from './FinalAdminPanels';
import { LogOut } from 'lucide-react';

const initialState = { message: '', type: '' };

const TABS = [
  { id: 'live_google', label: 'Live Google Box Office' },
  { id: 'trending_live', label: 'Trending Live' },
  { id: 'day_wise', label: 'Edit Day Wise Collections' },
  { id: 'import', label: '1 Click TMDB Import' },
  { id: 'critic', label: '5 Star Critic Reviews' },
  { id: 'editor', label: 'Manage Page' },
  { id: 'lists', label: 'Trending Popular' },
  { id: 'news', label: 'Post News' },
  { id: 'articles', label: 'Custom Articles' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'welcome', label: 'Welcome Message' },
  { id: 'access', label: 'Admin Access' },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('live_google');
  const [postState, postAction] = useFormState(publishPost, initialState);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl text-ivory md:text-4xl">Admin dashboard</h1>
          <p className="mt-2 text-sm text-muted">Private Admin Control Desk. Invite only access. This panel never auto refreshes, has no popup, no Year field and no API key input, so your search and forms stay as you left them.</p>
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

      {/* Panels stay mounted. Switching tabs or waiting never resets admin
          search text or half filled forms, and nothing auto refreshes here. */}
      <div className="grid grid-cols-1 gap-6">
        <div id="panel-live_google" role="tabpanel" aria-labelledby="tab-live_google" hidden={activeTab !== 'live_google'}><BoxOfficeManager /></div>
        <div id="panel-trending_live" role="tabpanel" aria-labelledby="tab-trending_live" hidden={activeTab !== 'trending_live'}><TrendingLivePanel /></div>
        <div id="panel-day_wise" role="tabpanel" aria-labelledby="tab-day_wise" hidden={activeTab !== 'day_wise'}><BoxOfficeManager /></div>
        <div id="panel-critic" role="tabpanel" aria-labelledby="tab-critic" hidden={activeTab !== 'critic'}><CriticReviewPanel /></div>
        <div id="panel-editor" role="tabpanel" aria-labelledby="tab-editor" hidden={activeTab !== 'editor'}>
          <MovieEditor />
        </div>
        <div id="panel-import" role="tabpanel" aria-labelledby="tab-import" hidden={activeTab !== 'import'}>
          <MovieImporter />
        </div>
        <div id="panel-lists" role="tabpanel" aria-labelledby="tab-lists" hidden={activeTab !== 'lists'} className="space-y-10">
          <section aria-label="Trending"><h2 className="mb-4 text-xl text-ivory">Trending</h2><TrendingManager /></section>
          <section aria-label="Popular"><h2 className="mb-4 text-xl text-ivory">Popular</h2><PopularManager /></section>
        </div>

        <div id="panel-news" role="tabpanel" aria-labelledby="tab-news" hidden={activeTab !== 'news'}>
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
        </div>
        <div id="panel-articles" role="tabpanel" aria-labelledby="tab-articles" hidden={activeTab !== 'articles'}><CustomArticlePanel /></div>
        <div id="panel-youtube" role="tabpanel" aria-labelledby="tab-youtube" hidden={activeTab !== 'youtube'}>
          <YouTubeManager />
        </div>
        <div id="panel-welcome" role="tabpanel" aria-labelledby="tab-welcome" hidden={activeTab !== 'welcome'}><WelcomePanel /></div>
        <div id="panel-access" role="tabpanel" aria-labelledby="tab-access" hidden={activeTab !== 'access'}><AdminAccessPanel /></div>
      </div>
    </div>
  );
}
