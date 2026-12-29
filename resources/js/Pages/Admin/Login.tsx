import React, { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ArrowLeftIcon, ArrowRightIcon, MoonIcon, SunIcon } from 'lucide-react';
import { BugMark } from '../../components/brand/BugMark';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('heiseenbug-admin-theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

export default function Login() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const { data, setData, post, processing, errors } = useForm({
    email: '',
    password: '',
    remember: true,
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('heiseenbug-admin-theme', theme);
  }, [theme]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    post('/admin/login');
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between bg-bg px-5 py-8 text-fg sm:px-8">
      <Head title="Admin Login" />

      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <a
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-fg/20 px-4 py-2 text-sm font-medium transition-colors duration-150 hover:border-fg hover:bg-surface"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to site
        </a>
        <button
          type="button"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-label="Toggle theme"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-fg/25 transition-colors duration-150 hover:border-fg hover:bg-surface"
        >
          {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
        </button>
      </div>

      <div className="mx-auto my-12 w-full max-w-md">
        <div className="rounded-[28px] border border-fg bg-bg p-7 sm:p-10">
          <div className="flex items-center justify-between">
            <BugMark className="h-8 w-16 text-fg" />
            <span className="font-mono text-xs text-muted">// admin access</span>
          </div>

          <h1 className="mt-8 font-display text-3xl font-bold tracking-tight">
            Sign in to HeiSeenBug
          </h1>
          <p className="mt-2 text-sm text-muted">
            Manage inquiries, case studies, and services from one place.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                placeholder="admin@heiseenbug.com"
                className={`mt-2 w-full rounded-2xl border bg-bg px-4 py-3 text-[15px] placeholder:text-muted transition-[border-color,box-shadow] duration-150 focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40 ${
                  errors.email ? 'border-danger' : 'border-fg/25'
                }`}
              />
              {errors.email && <p className="mt-2 text-sm text-danger">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
                placeholder="••••••••"
                className={`mt-2 w-full rounded-2xl border bg-bg px-4 py-3 text-[15px] placeholder:text-muted transition-[border-color,box-shadow] duration-150 focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40 ${
                  errors.password ? 'border-danger' : 'border-fg/25'
                }`}
              />
              {errors.password && <p className="mt-2 text-sm text-danger">{errors.password}</p>}
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted">
              <input
                type="checkbox"
                checked={data.remember}
                onChange={(e) => setData('remember', e.target.checked)}
                className="h-4 w-4 rounded border-fg/30 accent-fg"
              />
              Keep me signed in
            </label>

            <button
              type="submit"
              disabled={processing}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-fg px-6 text-sm font-semibold text-bg transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-accent-fg active:scale-[0.99] disabled:opacity-60"
            >
              <span>{processing ? 'Signing in…' : 'Sign in'}</span>
              <ArrowRightIcon className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </form>
        </div>
      </div>

      <p className="text-center font-mono text-xs text-muted">
        // HeiSeenBug Control Center
      </p>
    </div>
  );
}
