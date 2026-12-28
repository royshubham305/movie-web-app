// Logic tests with mock TMDB shaped data. No API key is used or needed.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  sortSearchResults,
  ratingDisplay,
  parseAmountToCrore,
  formatCrore,
  normalizeTitle,
  isFilmSpotlight,
} from '../lib/movie-utils.mjs';
import { boxOfficeSourceLinks, validateFetchedBoxOfficeRows } from '../lib/boxoffice-sources.mjs';
import { parseYouTubeVideoId } from '../lib/youtube-utils.mjs';

const fixtures = {
  'karan arjun': [
    { id: 1076732, title: 'Karan Arjun', release_date: '2022-12-14', original_language: 'te', popularity: 0.4, vote_average: 0, vote_count: 0, poster_path: '/b.jpg' },
    { id: 93519, title: 'Karan Arjun', release_date: '1995-01-13', original_language: 'hi', popularity: 3.08, vote_average: 6.7, vote_count: 133, poster_path: '/a.jpg' },
    { id: 1087311, title: 'Detective Karan Arjun', release_date: '', original_language: 'or', popularity: 0.03, vote_average: 0, vote_count: 0, poster_path: null },
  ],
  qurbani: [
    { id: 183659, title: 'Qurbani', release_date: '1980-06-19', original_language: 'hi', popularity: 2, vote_average: 7, vote_count: 40, poster_path: '/q.jpg' },
  ],
  king: [
    { id: 1145110, title: 'King', release_date: '2026-12-23', original_language: 'hi', popularity: 192, vote_average: 5.9, vote_count: 19, poster_path: '/k.jpg' },
    { id: 999, title: 'Kingdom', release_date: '2019-01-01', original_language: 'en', popularity: 50, vote_average: 7, vote_count: 900, poster_path: null },
  ],
  'ramayana part two': [
    { id: 1383500, title: 'Ramayana Part Two', release_date: '2028-10-20', original_language: 'hi', popularity: 10, vote_average: 0, vote_count: 0, poster_path: '/r.jpg' },
  ],
};

assert.equal(sortSearchResults(fixtures['karan arjun'], 'karan arjun')[0].id, 93519);
assert.equal(sortSearchResults(fixtures.qurbani, 'qurbani')[0].release_date.slice(0, 4), '1980');
assert.equal(sortSearchResults(fixtures.king, 'king')[0].id, 1145110);
assert.equal(sortSearchResults(fixtures['ramayana part two'], 'ramayana part two')[0].id, 1383500);
// Films without a poster are kept.
assert.ok(sortSearchResults(fixtures['karan arjun'], 'karan arjun').some((m) => m.poster_path === null));
// Duplicates across pages are removed.
assert.equal(sortSearchResults([...fixtures.qurbani, ...fixtures.qurbani], 'qurbani').length, 1);

// Rating trust rules.
assert.equal(ratingDisplay({ vote_average: 0, vote_count: 0 }), null);
assert.equal(ratingDisplay({ vote_average: 10, vote_count: 3 }), null);
assert.equal(ratingDisplay({ rating: 10 }), null);
assert.ok(ratingDisplay({ vote_average: 6.7, vote_count: 133 }));

// Crore formatting from every stored shape.
assert.equal(parseAmountToCrore('53.75 Cr'), 53.75);
assert.equal(parseAmountToCrore('250 Lakh'), 2.5);
assert.ok(Math.abs(parseAmountToCrore('1,85,11,510') - 1.851151) < 0.001);
assert.equal(formatCrore('15 Cr'), '₹15.00 Cr');

assert.equal(normalizeTitle('Dhurandhar : The Revenge'), 'Dhurandhar: The Revenge');
assert.equal(isFilmSpotlight({ tmdb_id: '93519' }), true);
assert.equal(isFilmSpotlight({ tmdb_id: null }), false);

// Request construction checks in the TMDB client. Name only, no year sent.
const tmdbSource = readFileSync(new URL('../lib/tmdb.js', import.meta.url), 'utf8');
assert.ok(tmdbSource.includes("'/search/movie'"));
assert.ok(tmdbSource.includes('query: name'));
assert.ok(!tmdbSource.includes('primary_release_year'));
assert.ok(!tmdbSource.includes('year:'));
assert.ok(tmdbSource.includes('sort_by: \'popularity.desc\''));

assert.equal(parseYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
assert.equal(parseYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
assert.equal(parseYouTubeVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
assert.equal(parseYouTubeVideoId('not a video'), null);
const dashboardSource = readFileSync(new URL('../app/admin/dashboard/page.jsx', import.meta.url), 'utf8');
for (const label of ['Live Google Box Office','Trending Live','Edit Day Wise Collections','1 Click TMDB Import','5 Star Critic Reviews','Manage Page','Trending Popular','Post News','Custom Articles','YouTube','Welcome Message','Admin Access']) assert.ok(dashboardSource.includes(label));
assert.equal(boxOfficeSourceLinks('King')[0].name, 'Sacnilk');
assert.ok(boxOfficeSourceLinks('King')[0].url.includes('sacnilk.com'));
assert.equal(validateFetchedBoxOfficeRows([{day:'Day 1',amount_crore:10,source_name:'Sacnilk',source_url:'https://www.sacnilk.com/example',label:'Official'}]).length,1);
assert.equal(validateFetchedBoxOfficeRows([{day:'Day 1',amount_crore:10,source_name:'Unknown',source_url:''}]).length,0);
console.log('All search, YouTube, box office source and limited admin logic tests passed.');

const navbarSource = readFileSync(new URL('../components/Navbar.jsx', import.meta.url), 'utf8');
for (const label of ['Home','Movies','Box Office','News','Reviews','OTT','YouTube','@ABReviews','Admin Desk']) assert.ok(navbarSource.includes(label));
const sideMenuSource = readFileSync(new URL('../components/SideMenu.jsx', import.meta.url), 'utf8');
for (const label of ['Home Dashboard','Box Tracker','Day Wise Collection','Clash Comparator','Reviews and Articles','YouTube Videos','Bollywood Cinema','South Indian','Pan India Films','Hollywood','All Time Blockbuster','Upcoming','Advance Tracking','Ask AB AI Assistant','Open Admin Desk']) assert.ok(sideMenuSource.includes(label));
const importerSource = readFileSync(new URL('../app/admin/dashboard/MovieImporter.jsx', import.meta.url), 'utf8');
for (const label of ['Bulk Sync +50 Real Movies','Hydrate Missing Posters','Published','1 Click Auto Import','Import and Pin to Hero','Delete']) assert.ok(importerSource.includes(label));
assert.ok(!importerSource.includes('>Hide<'));
const netlifySource = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
assert.ok(netlifySource.includes('@netlify/plugin-nextjs'));
assert.ok(netlifySource.includes('npm run build'));
console.log('Final Netlify feature labels passed.');
