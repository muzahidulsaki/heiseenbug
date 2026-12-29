import React from 'react';
import { Link } from '@inertiajs/react';
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  InboxIcon,
  LayersIcon,
  MailWarningIcon,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';

type DashboardProps = {
  stats: {
    unreadMessages: number;
    totalMessages: number;
    publishedProjects: number;
    totalProjects: number;
    publishedServices: number;
    totalServices: number;
  };
  recentMessages: Array<{
    id: number;
    name: string;
    email: string;
    service: string | null;
    message: string;
    status: string;
    created_at: string | null;
  }>;
  recentProjects: Array<{
    id: number;
    title: string;
    client: string;
    category: string;
    year: string;
    is_published: boolean;
  }>;
};

function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_STYLES: Record<string, string> = {
  unread: 'bg-accent text-accent-fg border-fg',
  read: 'bg-surface text-fg border-fg/20',
  replied: 'bg-fg text-bg border-fg',
  archived: 'bg-bg text-muted border-fg/15',
};

export default function Dashboard({ stats, recentMessages, recentProjects }: DashboardProps) {
  const cards = [
    {
      label: '// unread inbox',
      title: 'Unread Messages',
      value: stats.unreadMessages,
      sub: `${stats.totalMessages} total inquiries`,
      href: '/admin/messages?status=unread',
      icon: MailWarningIcon,
      highlight: stats.unreadMessages > 0,
    },
    {
      label: '// all leads',
      title: 'Total Messages',
      value: stats.totalMessages,
      sub: 'Contact form submissions',
      href: '/admin/messages',
      icon: InboxIcon,
      highlight: false,
    },
    {
      label: '// case studies',
      title: 'Projects',
      value: stats.publishedProjects,
      sub: `${stats.totalProjects} total (${stats.totalProjects - stats.publishedProjects} draft)`,
      href: '/admin/projects',
      icon: BriefcaseIcon,
      highlight: false,
    },
    {
      label: '// capabilities',
      title: 'Services',
      value: stats.publishedServices,
      sub: `${stats.totalServices} total (${stats.totalServices - stats.publishedServices} draft)`,
      href: '/admin/services',
      icon: LayersIcon,
      highlight: false,
    },
  ];

  return (
    <AdminLayout title="Dashboard" label="// overview">
      {/* KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className={`group flex flex-col justify-between rounded-[28px] border p-6 transition-all duration-150 hover:-translate-y-0.5 ${
                card.highlight
                  ? 'border-fg bg-accent text-accent-fg'
                  : 'border-fg/20 bg-bg hover:border-fg'
              }`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                    card.highlight
                      ? 'border-accent-fg/30 bg-accent-fg/10'
                      : 'border-fg/20 bg-surface'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span
                  className={`font-mono text-xs ${
                    card.highlight ? 'text-accent-fg/75' : 'text-muted'
                  }`}
                >
                  {card.label}
                </span>
              </div>

              <div className="mt-6">
                <p className="font-display text-4xl font-bold tracking-tight">{card.value}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{card.title}</p>
                    <p
                      className={`text-xs ${
                        card.highlight ? 'text-accent-fg/75' : 'text-muted'
                      }`}
                    >
                      {card.sub}
                    </p>
                  </div>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Split */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Recent Inquiries */}
        <section className="rounded-[28px] border border-fg/20 bg-bg p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-muted">// latest leads</p>
              <h2 className="mt-1 font-display text-xl font-bold tracking-tight">Recent Inquiries</h2>
            </div>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1.5 rounded-full border border-fg/25 px-4 py-2 text-xs font-medium transition-colors duration-150 hover:border-fg hover:bg-fg hover:text-bg"
            >
              Open inbox
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-fg/20 px-6 py-12 text-center">
              <p className="font-display text-base font-semibold">No messages yet</p>
              <p className="mt-1 text-sm text-muted">
                Submissions from the homepage contact form will appear here.
              </p>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-fg/10">
              {recentMessages.map((msg) => (
                <li key={msg.id} className="py-4 first:pt-0 last:pb-0">
                  <Link
                    href={`/admin/messages?selected=${msg.id}`}
                    className="group block rounded-2xl p-2 -mx-2 transition-colors hover:bg-surface/70"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-medium">{msg.name}</span>
                        <span className="font-mono text-xs text-muted">{msg.email}</span>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                          STATUS_STYLES[msg.status] ?? STATUS_STYLES.read
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm text-muted">{msg.message}</p>
                    <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-muted">
                      {msg.service && <span>// {msg.service}</span>}
                      <span>{formatDate(msg.created_at)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Portfolio Snapshot */}
        <section className="rounded-[28px] border border-fg/20 bg-bg p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-muted">// portfolio</p>
              <h2 className="mt-1 font-display text-xl font-bold tracking-tight">Case Studies</h2>
            </div>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1.5 rounded-full border border-fg/25 px-4 py-2 text-xs font-medium transition-colors duration-150 hover:border-fg hover:bg-fg hover:text-bg"
            >
              Manage
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="mt-6 space-y-3">
            {recentProjects.map((project) => (
              <li
                key={project.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-fg/15 bg-surface/50 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{project.title}</p>
                  <p className="truncate font-mono text-xs text-muted">
                    {project.client} · {project.category} · {project.year}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                    project.is_published
                      ? 'bg-accent text-accent-fg'
                      : 'border border-fg/20 text-muted'
                  }`}
                >
                  {project.is_published ? 'live' : 'draft'}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl border border-dashed border-fg/25 p-4">
            <p className="font-mono text-xs text-muted">// quick links</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href="/admin/vouchers"
                className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-fg transition-transform hover:scale-[1.02]"
              >
                + Create Voucher
              </Link>
              <Link
                href="/admin/projects"
                className="rounded-full bg-fg px-4 py-2 text-xs font-semibold text-bg transition-colors hover:bg-accent hover:text-accent-fg"
              >
                + New Project
              </Link>
              <Link
                href="/admin/services"
                className="rounded-full border border-fg/25 px-4 py-2 text-xs font-semibold transition-colors hover:border-fg hover:bg-surface"
              >
                Manage Services
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
