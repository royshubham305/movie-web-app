'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push('/admin/dashboard');
    router.refresh();
  };

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-sm flex-col justify-center py-8">
      <div className="mb-7 flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center border border-gold/50 font-display text-lg leading-none text-gold">
          AB
        </span>
        <span className="font-display text-xl text-ivory">Reviews</span>
      </div>

      <h1 className="text-3xl text-ivory">Admin sign in</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Manage films, news, and box office reports. Authorised access only.
      </p>

      <form onSubmit={handleLogin} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            placeholder="you@abreviews.com"
            className="h-11 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none placeholder:text-white/30 focus:border-gold/70"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            placeholder="Your password"
            className="h-11 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none placeholder:text-white/30 focus:border-gold/70"
          />
        </div>

        {error && (
          <p role="alert" className="border border-red-400/25 bg-red-950/20 px-3 py-2.5 text-sm text-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 bg-gold px-5 text-sm font-bold text-ink transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={16} aria-hidden="true" className="animate-spin" />
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      <Link href="/" className="mt-6 text-sm text-muted transition-colors hover:text-ivory">
        Return to the site
      </Link>
    </div>
  );
}
