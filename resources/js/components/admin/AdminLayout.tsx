import React, { ReactNode, useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
  BriefcaseIcon,
  ExternalLinkIcon,
  InboxIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  ReceiptTextIcon,
  SunIcon,
  XIcon,
  CheckCircle2Icon,
  AlertCircleIcon,
} from 'lucide-react';
import { BugMark } from '../brand/BugMark';

type SharedProps = {
  auth?: {
    user: {
      id: number;
      name: string;
      email: string;
      is_admin: boolean;
    } | null;
  };
  flash?: {
    success?: string | null;
    error?: string | null;
  };
  adminBadge?: {
    unreadMessages: number;
  } | null;
};

type AdminLayoutProps = {
  title: string;
  label?: string;
  actions?: ReactNode;
  children: ReactNode;
};

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('heiseenbug-admin-theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function AdminLayout({ title, label, actions, children }: AdminLayoutProps) {
  const { url, props } = usePage<SharedProps>();
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const user = props.auth?.user;
  const unreadMessages = props.adminBadge?.unreadMessages ?? 0;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('heiseenbug-admin-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (props.flash?.success) {
      setToast({ type: 'success', message: props.flash.success });
    } else if (props.flash?.error) {
      setToast({ type: 'error', message: props.flash.error });
    }
  }, [props.flash?.success, props.flash?.error]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navItems = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: LayoutDashboardIcon,
      active: url === '/admin' || url === '/admin/',
    },
    {
      name: 'Messages',
      href: '/admin/messages',
      icon: InboxIcon,
      active: url.startsWith('/admin/messages'),
      badge: unreadMessages > 0 ? unreadMessages : undefined,
    },
    {
      name: 'Projects',
      href: '/admin/projects',
      icon: BriefcaseIcon,
      active: url.startsWith('/admin/projects'),
    },
    {
      name: 'Services',
      href: '/admin/services',
      icon: LayersIcon,
      active: url.startsWith('/admin/services'),
    },
    {
      name: 'Vouchers',
      href: '/admin/vouchers',
      icon: ReceiptTextIcon,
      active: url.startsWith('/admin/vouchers'),
    },
  ];

  const handleLogout = () => {
    router.post('/admin/logout');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 py-6">
        <Link href="/admin" className="group flex items-center gap-3">
          <BugMark className="h-7 w-14 text-fg" />
          <div className="leading-tight">
            <span className="block font-display text-base font-bold tracking-tight">HeiSeenBug</span>
            <span className="font-mono text-[11px] text-muted">// admin</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/20 lg:hidden"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>

      <nav className="mt-2 flex-1 space-y-1.5 px-4" aria-label="Admin navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between rounded-full px-4 py-3 text-sm font-medium transition-[background-color,color,border-color] duration-150 ${
                item.active
                  ? 'bg-fg text-bg'
                  : 'text-fg/80 hover:bg-surface hover:text-fg'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" strokeWidth={2} />
                {item.name}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                    item.active
                      ? 'bg-accent text-accent-fg'
                      : 'bg-accent text-accent-fg'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-fg/15 p-4">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-full border border-fg/20 px-4 py-2.5 text-sm font-medium transition-colors duration-150 hover:border-fg hover:bg-surface"
        >
          <span>View live site</span>
          <ExternalLinkIcon className="h-4 w-4 text-muted" />
        </a>

        <div className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user?.name ?? 'Admin'}</p>
            <p className="truncate font-mono text-[11px] text-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-fg/20 transition-colors duration-150 hover:border-danger hover:bg-danger/10 hover:text-danger"
          >
            <LogOutIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-bg text-fg">
      <Head title={`${title} — Admin`} />

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-fg/15 bg-bg lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-fg/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-fg/15 bg-bg">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-fg/15 bg-bg/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-fg/20 lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <div>
                {label && <p className="font-mono text-xs text-muted">{label}</p>}
                <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {actions}
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-fg/25 transition-colors duration-150 hover:border-fg hover:bg-surface"
              >
                {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>

      {/* Flash Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full border px-5 py-3 text-sm font-medium shadow-lg ${
            toast.type === 'success'
              ? 'border-fg bg-fg text-bg'
              : 'border-danger bg-bg text-danger'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2Icon className="h-4 w-4 text-accent" />
          ) : (
            <AlertCircleIcon className="h-4 w-4" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 opacity-70 hover:opacity-100"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
