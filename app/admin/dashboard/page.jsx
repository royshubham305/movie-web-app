'use client';

import { useFormState } from 'react-dom';
import { useState } from 'react';
import { publishPost, toggleFeatured } from '@/app/actions/admin';
import { signOut } from '@/app/actions/auth';
import MovieImporter from './MovieImporter';
import MovieEditor from './MovieEditor';
import TrendingManager from './TrendingManager';
import PopularManager from './PopularManager';
import BoxOfficeManager from './BoxOfficeManager';

const initialState = { message: '', type: '' };

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('editor');
  const [postState, postAction] = useFormState(publishPost, initialState);
  const [featureState, featureAction] = useFormState(toggleFeatured, initialState);

  return (
    <div className="text-white">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Manage trending, popular, news posts and site content.</p>
        </div>
        <form action={signOut}>
          <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold text-sm border border-red-500/30 shadow">
            Sign Out
          </button>
        </form>
      </div>
      
      {/* Messages Area */}
      <div className="mb-6 space-y-2">
        {postState.message && (
          <div className={`px-4 py-3 rounded-lg border text-sm font-semibold ${postState.type === 'error' ? 'bg-red-950/40 border-red-500/30 text-red-200' : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'}`}>{postState.message}</div>
        )}
        {featureState.message && (
          <div className={`px-4 py-3 rounded-lg border text-sm font-semibold ${featureState.type === 'error' ? 'bg-red-950/40 border-red-500/30 text-red-200' : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'}`}>{featureState.message}</div>
        )}
      </div>

      {/* Tabs Header */}
      <div className="flex gap-2 border border-slate-800 bg-slate-900/60 rounded-xl p-2 mb-6 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('editor')}
          className={`py-2 px-4 font-bold whitespace-nowrap rounded-lg transition-colors ${activeTab === 'editor' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'}`}
        >
          Manage / Edit Pages
        </button>
        <button 
          onClick={() => setActiveTab('import')}
          className={`py-2 px-4 font-bold whitespace-nowrap rounded-lg transition-colors ${activeTab === 'import' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'}`}
        >
          Import New Movies
        </button>
        <button 
          onClick={() => setActiveTab('featured')}
          className={`py-2 px-4 font-bold whitespace-nowrap rounded-lg transition-colors ${activeTab === 'featured' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'}`}
        >
          Trending Manager
        </button>
        <button 
          onClick={() => setActiveTab('popular')}
          className={`py-2 px-4 font-bold whitespace-nowrap rounded-lg transition-colors ${activeTab === 'popular' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'}`}
        >
          Popular Manager
        </button>
        <button 
          onClick={() => setActiveTab('box_office')}
          className={`py-2 px-4 font-bold whitespace-nowrap rounded-lg transition-colors ${activeTab === 'box_office' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'}`}
        >
          Box Office
        </button>
        <button 
          onClick={() => setActiveTab('news')}
          className={`py-2 px-4 font-bold whitespace-nowrap rounded-lg transition-colors ${activeTab === 'news' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'}`}
        >
          Create News
        </button>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 gap-6">
        
        {activeTab === 'editor' && (
          <MovieEditor />
        )}

        {activeTab === 'import' && (
          <MovieImporter />
        )}

        {activeTab === 'featured' && (
          <TrendingManager />
        )}

        {activeTab === 'popular' && (
          <PopularManager />
        )}

        {activeTab === 'box_office' && (
          <BoxOfficeManager />
        )}

        {activeTab === 'news' && (
          <div className="bg-slate-900/60 p-6 rounded-xl border border-slate-800 col-span-2 shadow">
            <h2 className="text-xl font-extrabold mb-1">Post News / Update</h2>
            <p className="text-sm text-slate-400 mb-5">Create a new update that appears in Latest News.</p>
            <form action={postAction} className="space-y-4">
              <input 
                name="title"
                type="text" 
                placeholder="Title" 
                className="w-full p-2 rounded-lg bg-slate-950/40 border border-slate-700 focus:outline-none focus:border-purple-500"
                required
              />
              <input 
                name="image_url"
                type="text" 
                placeholder="Image URL (optional)" 
                className="w-full p-2 rounded-lg bg-slate-950/40 border border-slate-700 focus:outline-none focus:border-purple-500"
              />
              <textarea 
                name="content"
                placeholder="Write your update here..."
                className="w-full p-2 rounded-lg bg-slate-950/40 border border-slate-700 h-64 focus:outline-none focus:border-purple-500"
                required
              ></textarea>
              <button className="w-full bg-purple-600 py-2.5 rounded-lg font-extrabold hover:bg-purple-500 shadow">
                Publish Post
              </button>
            </form>
          </div>
        )}

        {activeTab === 'import' && (
          <div className="col-span-2">
            <MovieImporter />
          </div>
        )}

      </div>
      </div>
    </div>
  );
}
