import Image from 'next/image';
import BoxOfficeChart from '@/components/BoxOfficeChart';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Star } from 'lucide-react';
import { getMovieDetails, IMAGE_BASE_URL, BACKDROP_BASE_URL } from '@/lib/tmdb';
import { sortBoxOfficeRows } from '@/lib/boxoffice';
import { normalizeTitle, ratingDisplay, searchRatingLabel, languageLabel, formatCrore, formatDate } from '@/lib/movie-utils.mjs';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import MissingCollectionFetch from '@/components/MissingCollectionFetch';

async function getSupabaseData(id) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: metadata } = await supabase
    .from('movies_metadata')
    .select('*')
    .eq('tmdb_id', id)
    .single();

  const { data: newsPost } = await supabase
    .from('news')
    .select('*')
    .eq('tmdb_id', id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  return { metadata, newsPost };
}

export async function generateMetadata({ params }) {
  try {
    const movie = await getMovieDetails(params.id);
    if (movie?.title) {
      return {
        title: movie.title,
        description: movie.overview?.slice(0, 150),
      };
    }
  } catch (error) {
    // Fall back to the default title if TMDB is unavailable.
  }
  return { title: 'Film details' };
}

export default async function MovieDetail({ params }) {
  const { id } = params;
  const { metadata: extraData, newsPost } = await getSupabaseData(id);

  let movie = null;

  if (newsPost) {
    movie = {
      id: newsPost.tmdb_id || id,
      title: newsPost.title,
      overview: newsPost.content,
      poster_path: newsPost.image_url,
      backdrop_path: null,
      release_date: newsPost.release_date,
      vote_average: parseFloat(newsPost.rating || '0'),
      runtime: 0,
      genres: [],
      videos: newsPost.video_key
        ? { results: [{ site: 'YouTube', type: 'Trailer', key: newsPost.video_key }] }
        : { results: [] },
    };
  }

  if (!movie || (newsPost && newsPost.tmdb_id)) {
    try {
      const tmdbMovie = await getMovieDetails(id);
      if (tmdbMovie) {
        if (!movie) {
          movie = tmdbMovie;
        } else {
          movie = {
            ...tmdbMovie,
            title: movie.title || tmdbMovie.title,
            overview: movie.overview || tmdbMovie.overview,
            poster_path: movie.poster_path || tmdbMovie.poster_path,
            backdrop_path: tmdbMovie.backdrop_path || movie.backdrop_path,
            videos: movie.videos?.results?.length ? movie.videos : tmdbMovie.videos,
            vote_average: movie.vote_average || tmdbMovie.vote_average,
            vote_count: tmdbMovie.vote_count,
          };
        }
      }
    } catch (err) {
      console.warn(`TMDB fetch failed for ${id}, using local data only if available.`);
    }
  }

  if (!movie) {
    return (
      <div className="flex flex-col items-start gap-4 border border-white/10 px-6 py-20">
        <p className="text-2xl text-ivory">We could not find this title.</p>
        <Link href="/" className="link-gold">
          Back to the catalogue
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const trailer = movie.videos?.results?.find(
    (video) => video.site === 'YouTube' && video.type === 'Trailer'
  ) || movie.videos?.results?.[0];

  const posterSrc = movie.poster_path
    ? movie.poster_path.startsWith('http')
      ? movie.poster_path
      : `${IMAGE_BASE_URL}${movie.poster_path}`
    : null;

  const backdropSrc = movie.backdrop_path
    ? movie.backdrop_path.startsWith('http')
      ? movie.backdrop_path
      : `${BACKDROP_BASE_URL}${movie.backdrop_path}`
    : null;

  const heroImage = backdropSrc || posterSrc;
  const rating = Number(movie.vote_average);
  const year = movie.release_date?.slice(0, 4);
  const releaseLabel = movie.release_date
    ? new Date(movie.release_date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;
  const runtimeLabel = movie.runtime > 0
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : null;
  const boxOfficeRows = sortBoxOfficeRows(
    Array.isArray(newsPost?.box_office_data) ? newsPost.box_office_data : []
  );
  const cast = movie.credits?.cast?.slice(0, 10) || [];
  const directors = movie.credits?.crew?.filter((person) => person.job === 'Director') || [];
  const producers = movie.credits?.crew?.filter((person) => person.job === 'Producer') || [];
  const ratingInfo = ratingDisplay(movie);
  const ratingLabel = searchRatingLabel(movie);
  const moneyLabel = (value) =>
    Number(value) > 0 ? `$${Number(value).toLocaleString('en-US')}` : 'Not available';
  const boxOfficeSource = newsPost?.box_office_source || boxOfficeRows.find((row) => row.source)?.source || null;
  const boxOfficeLabel = newsPost?.box_office_label || boxOfficeRows.find((row) => row.label)?.label || null;
  const boxOfficeUpdated = formatDate(newsPost?.updated_at || newsPost?.created_at);
  const verdict = newsPost?.ab_verdict || null;

  return (
    <div className="space-y-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ivory"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back to the catalogue
      </Link>

      <section className="relative overflow-hidden border border-white/10 bg-raised">
        {heroImage && (
          <>
            <Image
              src={heroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/40" />
          </>
        )}

        <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[210px_minmax(0,1fr)] md:items-end md:p-10 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="relative mx-auto aspect-[2/3] w-40 overflow-hidden border border-white/10 bg-ink sm:w-48 md:mx-0 md:w-full">
            {posterSrc ? (
              <Image
                src={posterSrc}
                alt={`${movie.title} poster`}
                fill
                priority
                sizes="240px"
                className="object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center p-4 text-center font-display text-xl text-white/40">
                {movie.title}
              </div>
            )}
          </div>

          <div>
            <h1 className="text-4xl leading-[0.98] text-ivory md:text-6xl">{normalizeTitle(movie.title)}</h1>

            <div className="numeric mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              {ratingLabel && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-gold">
                  <Star size={14} aria-hidden="true" className="fill-gold" />
                  {ratingLabel}
                </span>
              )}
              {year && <span>{year}</span>}
              {runtimeLabel && <span>{runtimeLabel}</span>}
              {releaseLabel && <span className="hidden sm:inline">{releaseLabel}</span>}
            </div>

            {movie.genres?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {movie.genres.map((genre) => (
                  <span key={genre.id} className="chip">{genre.name}</span>
                ))}
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {trailer && (
                <a
                  href="#trailer"
                  className="inline-flex items-center justify-center gap-2 bg-gold px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
                >
                  Watch the trailer
                </a>
              )}
              {newsPost && (
                <Link
                  href={`/news/${newsPost.id}`}
                  className="inline-flex items-center justify-center gap-2 border border-white/20 px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:border-white/40"
                >
                  Read the full report
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-12">
          <section aria-labelledby="overview-heading">
            <h2 id="overview-heading" className="mb-4 border-b border-white/10 pb-3 text-2xl text-ivory">
              Overview
            </h2>
            <p className="max-w-[68ch] text-base leading-relaxed text-ivory/75">
              {movie.overview || 'No synopsis is available for this title yet.'}
            </p>
          </section>

          {true && (
            <section aria-labelledby="insights-heading">
              <h2 id="insights-heading" className="mb-4 border-b border-white/10 pb-3 text-2xl text-ivory">
                Box office
              </h2>

              {boxOfficeRows.length > 0 ? (
                <div className="overflow-x-auto border border-white/10">
                  <table className="w-full border-collapse text-left text-sm">
                    <caption className="sr-only">Box office collection by day</caption>
                    <thead>
                      <tr className="text-[11px] uppercase tracking-[0.16em] text-white/40">
                        <th scope="col" className="px-4 py-3 font-semibold">Day</th>
                        <th scope="col" className="px-4 py-3 text-right font-semibold">Collection</th>
                      </tr>
                    </thead>
                    <tbody>
                      {boxOfficeRows.map((row, index) => (
                        <tr key={index} className="border-t border-white/10">
                          <td className="px-4 py-3 text-ivory/80">{row.day}</td>
                          <td className="numeric px-4 py-3 text-right font-semibold text-gold">{formatCrore(row.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                newsPost?.ott_note ? <p className="border border-gold/30 bg-gold/10 px-5 py-8 text-sm text-gold">{newsPost.ott_note}</p> : <MissingCollectionFetch movieId={newsPost?.id || id} title={normalizeTitle(movie.title)} />
              )}
              {boxOfficeRows.length > 0 && <div className="mt-5"><BoxOfficeChart data={boxOfficeRows} source={boxOfficeSource} label={boxOfficeLabel} updated={boxOfficeUpdated} /></div>}
              <p className="mt-3 text-xs leading-relaxed text-white/45">
                Source: {boxOfficeSource || 'Source not recorded'}
                {boxOfficeLabel ? ` · ${boxOfficeLabel}` : ''}
                {boxOfficeUpdated ? ` · Updated ${boxOfficeUpdated}` : ''}
              </p>
            </section>
          )}

          <section aria-labelledby="verdict-heading">
            <h2 id="verdict-heading" className="mb-4 border-b border-white/10 pb-3 text-2xl text-ivory">
              AB Reviews verdict
            </h2>
            <p className="max-w-[68ch] text-base leading-relaxed text-ivory/75">
              {newsPost?.critic_rating ? `${Number(newsPost.critic_rating).toFixed(1)} / 5. ` : ''}{newsPost?.review_text || verdict || 'Not rated yet by AB Reviews.'}
            </p>
          </section>

          {(cast.length > 0 || directors.length > 0 || producers.length > 0) && (
            <section aria-labelledby="cast-heading">
              <h2 id="cast-heading" className="mb-4 border-b border-white/10 pb-3 text-2xl text-ivory">
                Cast and crew
              </h2>
              {directors.length > 0 && (
                <p className="text-sm text-muted">
                  <span className="font-semibold text-ivory">Director:</span>{' '}
                  {directors.map((person) => person.name).join(', ')}
                </p>
              )}
              {producers.length > 0 && (
                <p className="mt-2 text-sm text-muted">
                  <span className="font-semibold text-ivory">Producer:</span>{' '}
                  {producers.map((person) => person.name).join(', ')}
                </p>
              )}
              {cast.length > 0 && (
                <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                  {cast.map((person) => (
                    <li key={person.id || person.name}>
                      <p className="text-sm font-semibold text-ivory">{person.name}</p>
                      {person.character && <p className="text-xs text-white/45">{person.character}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {trailer && (
            <section id="trailer" aria-labelledby="trailer-heading" className="scroll-mt-24">
              <h2 id="trailer-heading" className="mb-4 border-b border-white/10 pb-3 text-2xl text-ivory">
                Official trailer
              </h2>
              <div className="aspect-video w-full border border-white/10 bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${trailer.key}`}
                  title={`${movie.title} trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-8">
          {extraData?.ott_providers?.length > 0 && (
            <section aria-labelledby="watch-heading">
              <h2 id="watch-heading" className="mb-3 border-b border-white/10 pb-3 text-lg text-ivory">
                Where to watch
              </h2>
              <div className="flex flex-wrap gap-2">
                {extraData.ott_providers.map((provider, index) => (
                  <span key={index} className="chip">{provider.name}</span>
                ))}
              </div>
            </section>
          )}

          {movie.production_companies?.length > 0 && (
            <section aria-labelledby="studio-heading">
              <h2 id="studio-heading" className="mb-3 border-b border-white/10 pb-3 text-lg text-ivory">
                Production
              </h2>
              <ul className="space-y-2 text-sm text-muted">
                {movie.production_companies.map((company) => (
                  <li key={company.id}>{company.name}</li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="facts-heading">
            <h2 id="facts-heading" className="mb-3 border-b border-white/10 pb-3 text-lg text-ivory">
              Details
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-white/40">Released</dt>
                <dd className="numeric text-right text-ivory/80">{releaseLabel || '—'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-white/40">Runtime</dt>
                <dd className="numeric text-right text-ivory/80">{runtimeLabel || '—'}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-white/40">Rating</dt>
                <dd className="numeric text-right text-ivory/80">
                  {ratingLabel || 'Not available'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-white/40">Language</dt>
                <dd className="text-right text-ivory/80">{languageLabel(movie.original_language)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-white/40">Budget</dt>
                <dd className="numeric text-right text-ivory/80">{moneyLabel(movie.budget)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-white/40">TMDB revenue</dt>
                <dd className="numeric text-right text-ivory/80">{moneyLabel(movie.revenue)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-white/40">TMDB id</dt>
                <dd className="numeric text-right text-ivory/80">{movie.id}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
