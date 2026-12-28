<div align="center">

# Movie Web App

[![Next.js](https://img.shields.io/badge/Next.js-14-1a1a1a?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18-1a1a1a?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![GitHub stars](https://img.shields.io/github/stars/royshubham305/movie-web-app?style=for-the-badge&logo=github&logoColor=white)](https://github.com/royshubham305/movie-web-app)

**A movie site you control from an admin dashboard.**

Your lists first. TMDB data as backup. News and box office, managed by hand.

### Your lists first, TMDB as backup

Pick the movies for Trending and Popular yourself. If a list is empty, the site fills it from TMDB on its own.

</div>

---

Movie Web App is a Next.js site for movies and movie news. Visitors see Featured, Trending Now, Popular Movies, and Latest News on the home page. You manage all of it from an admin dashboard.

Movie data comes from two places. TMDB gives you discovery and details from its API. Supabase stores the pages, lists, news, and box office rows that you create yourself. Your content wins. TMDB only fills the gaps.

## What it can do

- **Home page.** Featured, Trending Now, Popular Movies, and Latest News.
- **Admin dashboard.** Create and edit movie pages, build Trending and Popular lists, publish news, and update box office rows.
- **Custom lists with a fallback.** If your custom list has movies, the home page shows only those. If it is empty, the home page falls back to TMDB.
- **Box office tracking.** Add a row for each day and see it on the movie page and the Box Office page.

## How it works

1. TMDB data is fetched on the server in `lib/tmdb.js`, using your `TMDB_API_KEY`.
2. Your own data is stored in Supabase and loaded through server actions in `app/actions/admin.js`.
3. The home page checks your custom lists first, in `app/actions/home.js`. Empty list, TMDB fills it.
4. You log in with Supabase Auth and land on `/admin/dashboard`. Server actions check your role in the `profiles` table before they let you change anything.

## Install

There is no live demo link and no download. Run it yourself from source.

### 1. Get the code and install

```bash
git clone https://github.com/royshubham305/movie-web-app.git
cd movie-web-app
npm install
```

### 2. Add your keys

Create a file called `.env.local` in the root. Do not commit it.

```env
TMDB_API_KEY=your_tmdb_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Set up the database

Run `setup_database.sql` once in the Supabase SQL editor. Then run each file in `supabase/migrations/` in order. The setup file is safe to run again.

After you sign up, make your account an admin. Run this in Supabase, with your own email:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

### 4. Run it

```bash
npm run dev
```

## Quick Start

Once it is running, this is the normal flow.

1. Open the site and check the home page. With no custom lists yet, Trending and Popular come from TMDB.
2. Log in and open the admin dashboard.
3. Import a movie, or build your own Trending and Popular lists.
4. Publish a news post, or add box office rows for a movie.
5. Refresh the home page. Your lists now show instead of the TMDB backup.

## Admin dashboard

| Tab | What it does |
| --- | --- |
| Import New Movies | Creates a movie page in the database. You can also publish it to Latest News at the same time. |
| Trending Manager | Builds your custom Trending list. Adding a movie also creates or updates its movie page, so the site can show it. |
| Popular Manager | Same as Trending, but for Popular. |
| Manage / Edit Pages | Edit or delete movie pages and choose Publish to Latest News. Filters for Published, Trending, Popular, and Other Drafts. |
| Create News | Write a standalone news post and publish it. |
| Box Office | Update the daily box office rows stored on a movie page. |

## Box office

Box office data lives in `news.box_office_data`. It is a JSON list of rows, and each row has a `day` and an `amount`.

The same data shows in three places. The movie detail page, the Box Office page, and any section that renders the stored movie page.

## Database

Supabase holds the data. Auth and Postgres, through `@supabase/ssr` and `@supabase/supabase-js`.

| Table | What it holds |
| --- | --- |
| `news` | Movie pages and news posts. Columns include `id`, `tmdb_id`, `title`, `content`, `image_url`, `video_key`, `release_date`, `rating`, `box_office_data`, `published`, and `author_id`. |
| `custom_trending` | Your custom lists for Trending and Popular. Columns are `tmdb_id` and `category`. Popular uses the same table, with a `popular_` prefix in the category value. |
| `movies_metadata` | Extra data, like `is_featured`. |
| `profiles` | Who is an admin. The check is `role = 'admin'`. |

## Built with

- Next.js 14, App Router
- React 18
- Tailwind CSS
- Supabase, Auth plus Postgres
- TMDB API for movie discovery and details

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the site locally for development |
| `npm run build` | Build the site for production |
| `npm run start` | Run the production build |
| `npm run lint` | Run lint checks |

## Limits, stated plainly

- You need your own TMDB key and your own Supabase project. The site will not run without them.
- Only an admin account can use the dashboard. A normal sign up is not enough, you must set the role to admin in Supabase.
- Box office rows are entered by hand. Nothing updates them on its own.
- If you build a custom list, the home page shows only your picks for that section. TMDB stops filling it until the list is empty again.

## Project structure

```text
app/                    Routes and server actions, App Router
app/actions/            Server actions for TMDB, home feed, and admin work
app/admin/dashboard/    Admin UI, importer, editor, trending, popular, box office, news
components/             UI parts like HomeFeed, MovieCard, TrendingCarousel, Navbar
lib/                    TMDB client and Supabase client helper
utils/supabase/         Supabase helpers for server, client, and middleware
supabase/migrations/    Database migrations, SQL files
setup_database.sql      Full database setup, run this first
```

## License

Private. All rights reserved.
