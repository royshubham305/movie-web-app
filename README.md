# Movie Web App

A modern Next.js movie application with a powerful Admin Dashboard, supporting both automated TMDB API data and fully custom managed content.

## Features

- Home page sections: Featured, Trending Now, Popular Movies, Latest News
- Admin Dashboard: create/edit movie pages, manage Trending/Popular custom lists, publish news, manage box office rows
- Custom-first fallback: if a custom list is empty, the site automatically falls back to TMDB API

## Tech Stack

- Next.js 14 (App Router)
- React 18
- Tailwind CSS
- Supabase (Auth + Postgres) using @supabase/ssr and @supabase/supabase-js
- TMDB API for movie discovery/details

## How It Works

### Public Site

- **TMDB data** is fetched server-side from [tmdb.js](file:///c:/Users/roysh/Desktop/movie%20web%20app/lib/tmdb.js) using `TMDB_API_KEY`.
- **Custom data** is stored in Supabase and loaded via server actions in [admin.js](file:///c:/Users/roysh/Desktop/movie%20web%20app/app/actions/admin.js).
- **Trending / Popular logic (custom-first fallback)**:
  - If your custom list has movies, the home page shows only those.
  - If your custom list is empty, the home page falls back to TMDB.
  - Implemented in [home.js](file:///c:/Users/roysh/Desktop/movie%20web%20app/app/actions/home.js).

### Admin Workflows (Tabs)

- **Import New Movies**: creates a movie page in the database and (optionally) publishes it to Latest News.
- **Trending Manager**: builds a custom Trending list. When you add a movie, the app creates/updates its movie page so the UI can render it.
- **Popular Manager**: same as Trending, but for Popular.
- **Manage / Edit Pages**: edit/delete movie pages and control “Publish to Latest News”.
  - Includes filters: Published (News), Trending (Custom), Popular (Custom), Other Drafts.
- **Create News**: standalone news posts (published).
- **Box Office**: update daily box office rows stored in the movie page.

## Box Office Workflow

- Box office data is stored in `news.box_office_data` (JSON array of `{ day, amount }`).
- This data is shown on:
  - Movie detail page
  - Box Office page
  - Any UI section that renders the stored movie page data

## Database (Supabase)

### Setup

Run [setup_database.sql](file:///c:/Users/roysh/Desktop/movie%20web%20app/setup_database.sql) once in the Supabase SQL editor, then run each file in `supabase/migrations/` in order. `setup_database.sql` is idempotent and safe to re-run.

After signing up, promote your account to admin:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

### Tables Used

- `news`: movie pages and news posts
  - Common columns: `id`, `tmdb_id`, `title`, `content`, `image_url`, `video_key`, `release_date`, `rating`, `box_office_data` (JSON), `published`, `author_id`
- `custom_trending`: custom lists for Trending and Popular
  - Columns: `tmdb_id`, `category`
  - Popular uses the same table with a `popular_` prefix in the `category` value
- `movies_metadata`: extra metadata like `is_featured`
- `profiles`: admin role check (`role = 'admin'`)

### Auth / Admin Protection

- Login uses Supabase Auth and redirects to `/admin/dashboard`.
- Server actions verify admin access by reading `profiles.role` in [admin.js](file:///c:/Users/roysh/Desktop/movie%20web%20app/app/actions/admin.js).

## Project Structure

- `app/`: routes + server actions (App Router)
- `app/actions/`: server actions for TMDB, home feed, admin CRUD
- `app/admin/dashboard/`: admin UI (tabs: importer/editor/trending/popular/box-office/news)
- `components/`: reusable UI components (HomeFeed, MovieCard, TrendingCarousel, Navbar, etc.)
- `lib/`: TMDB client + Supabase client helper
- `utils/supabase/`: Supabase SSR helpers (server/client/middleware)
- `supabase/migrations/`: database migrations (SQL)

## Setup & Installation

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` (do not commit it):

```env
TMDB_API_KEY=your_tmdb_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Create the database schema: run `setup_database.sql`, then the files in `supabase/migrations/` (see [Database](#database-supabase)).

4. Run the dev server:

```bash
npm run dev
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## License

Private / Proprietary.
