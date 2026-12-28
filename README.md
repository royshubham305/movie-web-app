# AB Reviews Box Office

Professional black and gold cinematic movie review and box office website.
Built with Next.js, React, JavaScript JSX, Tailwind CSS, TMDB, YouTube,
Gemini live search grounding and Supabase Auth plus Postgres.

Team: Founder Shivam Yadav (Bholu), Co Founder Shubham, Manager Vivek Kumar Yadav.
YouTube channel: https://www.youtube.com/channel/UC3ku5JX-isEbC70j019iIgw

## What is included

Public website:

- AB Reviews Box Office title, logo, clickable @ABReviews YouTube link.
- Top navigation: Home, Movies, Box Office, News, Reviews, OTT, YouTube,
  search bar, notification bell and Admin Desk lock.
- Side menu: Home Dashboard, Box Tracker, Day Wise Collection, Clash
  Comparator, Reviews and Articles, YouTube Videos.
- Industries: Bollywood Cinema, South Indian, Pan India Films, Hollywood.
- Quick Actions: All Time Blockbuster, Upcoming, Advance Tracking,
  Ask AB AI Assistant, Open Admin Desk.
- Search by movie name only. Exact title first. Poster or clean title
  fallback. Release year and language show in results. No Year field.
- Pinned hero, Today Box Office card, trending films and categories:
  Bollywood, Hollywood, Tollywood, Anime, OTT Web Series, South Indian,
  Pan India Films.
- Movie detail shows full TMDB information first: poster, backdrop, story,
  cast, director, producer, production, rating, release date, language,
  genres, trailer, budget and certification where TMDB provides it.
- Box Office section below movie detail with day wise and total collection,
  source link, date covered and Estimate or Official label.
- Box Tracker sorts latest release date first, then older films. Duplicate
  film cards are merged by TMDB id.
- Day Wise Collection search covers every imported film. Bar graph, line
  graph and pie chart use sourced published rows only.
- Clash Comparator search works on both sides. Winner uses sourced rows only.
- Pan India and South Indian pages show ranked sourced collections.
- News, Reviews and Articles, critic ratings and custom articles.
- YouTube latest 15 channel videos refresh automatically through the server.
- Notification bell shows latest box office and news updates.
- Welcome message moves like a marquee ticker. There is no home live
  message bar.
- Viewer pages refresh live every minute. Admin Desk never auto refreshes.

Admin Desk:

- Invite only owner controlled access. No public signup.
- Admin Access tab creates editor or admin accounts with a temporary
  password, and can pause, resume, reset password or remove access.
- Live Google Box Office fetch with preview before publish and optional
  Pin to Hero.
- Trending Live fetch by industry with cited preview before publish.
- Edit Day Wise Collections with direct cited fetch, manual fallback and
  clear publish destination.
- 1 Click TMDB Import by movie name only. Published or 1 Click Auto Import,
  Delete, Pin to Hero and Import and Pin to Hero. No Hide button.
- Bulk Sync plus 50 imports only films not already in the catalog. Total
  Movies count updates live on the import page.
- Hydrate Missing Posters from TMDB.
- Trending Popular with Move Up, Move Down, Pin to Hero and Add direct
  import beside each film.
- 5 Star Critic Reviews, Manage Page, Post News, Custom Articles, YouTube
  admin and Welcome Message draft, publish, hide, show and marquee preview.
- Inline panels only. No popup or modal. No API key input in Admin Desk.

Ask AB AI Assistant and missing collections:

- Website data is checked first: cast, rating, budget, release, collection.
- If collection is missing or latest data is needed, Gemini Google Search
  grounding checks Sacnilk first, then Bollywood Hungama, Box Office India,
  Pinkvilla and official producer posts.
- Only cited figures are shown or saved, with source link, date and Estimate
  or Official label. No fake figure is created.
- Admin Fetch All Missing Collections fills released films in batches.
- Direct OTT films show a cited OTT note instead of a fake theatrical figure.
- Not available appears only when no trusted source supports the answer.
- Visitors cannot publish data. Saving requires invite only Admin Desk login.

## Folder structure

```text
app/                    Pages and routes, Next.js App Router
app/actions/            Server actions for TMDB, box office, Ask AB, admin
app/admin/dashboard/    Private Admin Control Desk tabs and managers
app/box-office/         Box Tracker, latest release date first
app/day-wise/           Day Wise Collection search and graphs
app/clash/              Clash Comparator
app/ask-ab/             Ask AB AI Assistant
app/category/[slug]/    Bollywood, Hollywood, Tollywood, South, Pan India, Anime, OTT
app/movie/[id]/         Full TMDB detail, then Box Office section
app/news/               News and film spotlights
app/reviews/            Reviews and Articles
app/search/             Movie name only search
app/youtube/            Latest 15 AB Reviews videos
components/             Navbar, side menu, ticker, bell, cards, charts
lib/                    TMDB, YouTube, Gemini, categories, source rules
utils/supabase/         Supabase server, client and middleware helpers
public/                 AB Reviews logo and static assets
scripts/                Logic tests, run with npm test
supabase/migrations/    Database migrations
setup_database.sql      Full database setup, run this first
netlify.toml            Netlify build command, publish folder and Next.js plugin
.env.example            Environment variable names only, no real values
```

## Environment variables

Real values go in `.env.local` on your computer and in Netlify Site settings,
Environment variables. Never commit real values to GitHub, never put them in
frontend code and never paste them in chat or presentation slides.

```env
TMDB_API_KEY=
YOUTUBE_API_KEY=
GEMINI_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_YOUTUBE_CHANNEL_ID=UC3ku5JX-isEbC70j019iIgw
NEXT_PUBLIC_SITE_URL=
```

Notes:

- TMDB_API_KEY, YOUTUBE_API_KEY, GEMINI_API_KEY and
  SUPABASE_SERVICE_ROLE_KEY are server only secrets.
- SUPABASE_SERVICE_ROLE_KEY is used only by owner Admin Access actions.
  Never expose it in browser code.
- NEXT_PUBLIC_SITE_URL should be your final domain, for example
  https://your-domain.example after the domain is assigned.
- Rotate any API key that was ever pasted in chat before public launch.
- Gemini live search needs Google AI Studio quota or billing for Google
  Search grounding. If quota is blocked, the site shows clear status,
  trusted source links and manual publish. It does not invent figures.
- No direct Sacnilk API access is claimed. Sacnilk is first source priority
  for cited fetch and manual checking.

## Supabase setup

1. Create a Supabase project.
2. Open SQL Editor and run `setup_database.sql`. It is safe to re run.
3. If setting up fresh, also run files in `supabase/migrations/` in order.
4. Go to Authentication, Providers, Email. Keep Email enabled.
5. Go to Authentication settings and disable public sign ups. Admin Desk is
   invite only.
6. Create the owner user yourself in Authentication, Users, Add user, with
   email and password. Do not share that password in chat.
7. In SQL Editor, promote that user to owner with your own email:

```sql
update public.profiles
set role = 'owner', status = 'active'
where id = (select id from auth.users where email = 'owner@example.com');
```

8. Copy Project URL to NEXT_PUBLIC_SUPABASE_URL.
9. Copy anon public key to NEXT_PUBLIC_SUPABASE_ANON_KEY.
10. Copy service role key to SUPABASE_SERVICE_ROLE_KEY in Netlify only.
11. Log in to Admin Desk as owner, open Admin Access, create editor or admin
    accounts for Shivam, Shubham or Vivek as needed, share temporary
    passwords privately once.

## Run locally in VS Code

```bash
npm install
cp .env.example .env.local
npm test
npm run dev
```

Fill `.env.local` with your own values before `npm run dev`. Open the folder
in VS Code and show app, components, lib, public, setup_database.sql,
netlify.toml, package.json and README.md to the external examiner.

## Push to GitHub

1. Create a new GitHub repository.
2. Push this folder.
3. Before pushing, confirm `.env.local`, `node_modules` and `.next` are not
   included. `.gitignore` already blocks them and keeps `.env.example`.
4. Never commit real API keys, Supabase service role key or passwords.

## Deploy on Netlify and keep your existing domain

1. Log in to Netlify.
2. Click Add new site, Import an existing project.
3. Choose GitHub and select this repository.
4. Build settings are read from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Plugin: `@netlify/plugin-nextjs`
   - Node version: 20
5. Before first deploy, open Site settings, Environment variables and add
   every variable from `.env.example` with real values.
6. Deploy the site.
7. Open the temporary Netlify URL and test home, search, movie detail,
   Box Tracker, Day Wise, Clash, News, Reviews, OTT, YouTube, notification
   bell, welcome marquee and Admin Desk login.
8. To keep your existing domain, open Domain management, Add a domain, enter
   your existing domain and assign it to this new Netlify site.
9. If the domain is already attached to another Netlify site, remove it from
   that old site first, then add it to this site. The domain name stays the
   same, only the site it points to changes.
10. If the domain uses Netlify DNS, Netlify will manage DNS records for the
    assigned site. If DNS is outside Netlify, follow the exact DNS records
    Netlify shows for your domain. Do not guess records.
11. Wait for DNS verification, then enable HTTPS certificate in Domain
    management. Netlify provisions the certificate automatically after DNS
    is correct.
12. Set NEXT_PUBLIC_SITE_URL to the final https domain and redeploy.
13. Test the final domain on phone and laptop, then test Admin Desk publish
    on one device and viewer live refresh on another device.

## Deploy test checklist

- Home pinned hero and Today Box Office card.
- Search Karan Arjun, Qurbani, King, Ramayana, Pushpa, Jawan, Pathaan,
  Dunki and Dhurandhar by name only.
- Movie card click shows full TMDB detail first, Box Office section below.
- Box Tracker latest film first, no duplicate King card.
- Day Wise search, bar graph, line graph, pie chart where territory data
  exists.
- Clash Comparator both side search.
- Pan India collections with source, date and Estimate label.
- News, Reviews and Articles, OTT and YouTube latest 15 videos.
- Notification bell latest box office and news.
- Welcome marquee moves, no home live message bar.
- Admin login invite only, wrong or public signup cannot enter.
- Live Google fetch preview, Trending Live, Edit Day Wise direct fetch,
  publish destination links.
- 1 Click TMDB Import Published or Import, Delete, Pin to Hero, Bulk Sync
  plus 50, Hydrate Missing Posters, total count live update.
- Trending Popular Move Up, Move Down, Pin and Add direct import.
- Ask AB Assistant website data first, cited internet fetch when missing.
- Fetch All Missing Collections batch, direct OTT note, no fake figure.
- Admin Desk does not auto refresh and forms do not reset.
- Second device viewer page updates after admin publish.

## College presentation notes

- Problem: fans need film details, trustworthy box office numbers, day wise
  graphs and channel videos in one simple place.
- Idea: AB Reviews Box Office connects the YouTube channel audience with a
  searchable movie database and sourced collection tracker.
- Frontend: Next.js React JSX pages, Tailwind CSS black and gold cinematic
  design, side menu, top navigation, notification bell and marquee ticker.
- Backend: Next.js server actions protect API keys. Browser calls the
  website server, server calls TMDB, YouTube and Gemini.
- Database: Supabase Postgres stores imported films, collections, news,
  reviews, articles, YouTube selections, welcome message and admin roles.
- Trust design: Sacnilk first source priority, then Bollywood Hungama,
  Box Office India, Pinkvilla and official producer posts. Every figure
  needs source link, date and Estimate or Official label.
- Admin design: invite only owner controlled access, temporary passwords,
  pause, reset and remove access. No public signup.
- Data flow: TMDB import fills film identity and detail. Gemini Google
  Search grounding fetches cited collection rows for preview. Admin checks
  and publishes. Viewer pages refresh live.
- Honest limits: live TMDB, YouTube, Gemini and Supabase need real keys and
  quota. Gemini grounding can be quota blocked. Missing collections fill in
  Admin batches, not all at once. Advance booking figures publish only with
  cited source. Domain and HTTPS must be tested after Netlify assignment.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the site locally |
| `npm test` | Search, YouTube, source and final feature logic tests |
| `npm run lint` | Lint checks |
| `npm run build` | Production build for Netlify |
| `npm run start` | Run the production build |
