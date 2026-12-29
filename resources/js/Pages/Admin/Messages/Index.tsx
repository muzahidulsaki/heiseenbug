import React, { useEffect, useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import {
  MailIcon,
  SearchIcon,
  Trash2Icon,
  CheckIcon,
  ArchiveIcon,
  InboxIcon,
} from 'lucide-react';
import { AdminLayout } from '../../../components/admin/AdminLayout';

type MessageStatus = 'unread' | 'read' | 'replied' | 'archived';

type ContactMessage = {
  id: number;
  name: string;
  email: string;
  service: string | null;
  message: string;
  status: MessageStatus;
  notes: string;
  created_at: string | null;
};

type MessagesIndexProps = {
  messages: ContactMessage[];
  counts: {
    all: number;
    unread: number;
    read: number;
    replied: number;
    archived: number;
  };
  filters: {
    status: string;
    search: string;
  };
};

const STATUS_TABS: Array<{ key: 'all' | MessageStatus; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read', label: 'Read' },
  { key: 'replied', label: 'Replied' },
  { key: 'archived', label: 'Archived' },
];

const STATUS_BADGE: Record<MessageStatus, string> = {
  unread: 'bg-accent text-accent-fg border-fg',
  read: 'bg-surface text-fg border-fg/20',
  replied: 'bg-fg text-bg border-fg',
  archived: 'bg-bg text-muted border-fg/15',
};

function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MessagesIndex({ messages, counts, filters }: MessagesIndexProps) {
  const [search, setSearch] = useState(filters.search ?? '');
  const [selectedId, setSelectedId] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('selected');
      if (param) {
        const parsed = Number(param);
        if (messages.some((m) => m.id === parsed)) return parsed;
      }
    }
    return messages[0]?.id ?? null;
  });

  const selected = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? messages[0] ?? null,
    [messages, selectedId]
  );

  const [statusDraft, setStatusDraft] = useState<MessageStatus>(selected?.status ?? 'unread');
  const [notesDraft, setNotesDraft] = useState<string>(selected?.notes ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selected) {
      setStatusDraft(selected.status);
      setNotesDraft(selected.notes ?? '');
    }
  }, [selected?.id, selected?.status, selected?.notes]);

  const applyFilter = (nextStatus: string, nextSearch: string) => {
    router.get(
      '/admin/messages',
      {
        status: nextStatus === 'all' ? undefined : nextStatus,
        search: nextSearch.trim() || undefined,
      },
      { preserveState: true, replace: true }
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilter(filters.status, search);
  };

  const handleSave = (nextStatus?: MessageStatus) => {
    if (!selected) return;
    const statusToSave = nextStatus ?? statusDraft;
    setSaving(true);
    router.patch(
      `/admin/messages/${selected.id}`,
      {
        status: statusToSave,
        notes: notesDraft,
      },
      {
        preserveScroll: true,
        onFinish: () => setSaving(false),
      }
    );
  };

  const handleDelete = (msg: ContactMessage) => {
    if (!window.confirm(`Delete message from ${msg.name}? This cannot be undone.`)) return;
    router.delete(`/admin/messages/${msg.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        if (selectedId === msg.id) {
          const next = messages.find((m) => m.id !== msg.id);
          setSelectedId(next?.id ?? null);
        }
      },
    });
  };

  return (
    <AdminLayout title="Contact Messages" label="// leads inbox">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = (filters.status || 'all') === tab.key;
            const count = counts[tab.key];
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => applyFilter(tab.key, search)}
                className={`flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? 'border-fg bg-fg text-bg'
                    : 'border-fg/20 bg-bg hover:border-fg'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`font-mono text-xs ${active ? 'text-bg/70' : 'text-muted'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, service…"
            className="h-10 w-full rounded-full border border-fg/25 bg-bg pl-10 pr-4 text-sm placeholder:text-muted focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40"
          />
        </form>
      </div>

      {/* Master-Detail View */}
      {messages.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-dashed border-fg/25 px-6 py-20 text-center">
          <InboxIcon className="mx-auto h-10 w-10 text-muted" strokeWidth={1.5} />
          <h2 className="mt-4 font-display text-xl font-bold">No matching messages</h2>
          <p className="mt-1 text-sm text-muted">
            Try clearing your filters or wait for new contact form inquiries.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="space-y-3 lg:col-span-5">
            {messages.map((msg) => {
              const isSelected = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setSelectedId(msg.id)}
                  className={`w-full rounded-[24px] border p-5 text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-fg bg-surface'
                      : 'border-fg/15 bg-bg hover:border-fg/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold tracking-tight">
                        {msg.name}
                      </p>
                      <p className="truncate font-mono text-xs text-muted">{msg.email}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                        STATUS_BADGE[msg.status]
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-muted">{msg.message}</p>
                  <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[11px] text-muted">
                    <span>{msg.service ? `// ${msg.service}` : '// general'}</span>
                    <span>{formatDate(msg.created_at)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Pane */}
          {selected && (
            <div className="lg:col-span-7">
              <div className="sticky top-24 rounded-[28px] border border-fg bg-bg p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-fg/15 pb-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-2xl font-bold tracking-tight">
                        {selected.name}
                      </h2>
                      <span
                        className={`rounded-full border px-3 py-0.5 font-mono text-xs font-medium ${
                          STATUS_BADGE[selected.status]
                        }`}
                      >
                        {selected.status}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-sm text-muted">{selected.email}</p>
                    <p className="mt-2 font-mono text-xs text-muted">
                      {selected.service ? `Service: ${selected.service} · ` : ''}
                      Received {formatDate(selected.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent(
                        `Re: Your HeiSeenBug inquiry${selected.service ? ` (${selected.service})` : ''}`
                      )}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-fg transition-transform duration-150 hover:scale-[1.02]"
                    >
                      <MailIcon className="h-4 w-4" />
                      Reply via Email
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(selected)}
                      aria-label="Delete message"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-fg/20 text-muted transition-colors hover:border-danger hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2Icon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Message Body */}
                <div className="mt-6">
                  <p className="font-mono text-xs text-muted">// message</p>
                  <div className="mt-2 whitespace-pre-wrap rounded-2xl border border-fg/15 bg-surface/50 p-5 text-[15px] leading-relaxed">
                    {selected.message}
                  </div>
                </div>

                {/* Quick Status + Internal Notes */}
                <div className="mt-6 space-y-5 border-t border-fg/15 pt-6">
                  <div>
                    <p className="text-sm font-medium">Status</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(['unread', 'read', 'replied', 'archived'] as MessageStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setStatusDraft(st);
                            handleSave(st);
                          }}
                          className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 font-mono text-xs font-medium capitalize transition-colors ${
                            statusDraft === st
                              ? 'border-fg bg-fg text-bg'
                              : 'border-fg/20 hover:border-fg'
                          }`}
                        >
                          {st === 'archived' && <ArchiveIcon className="h-3.5 w-3.5" />}
                          {st === 'replied' && <CheckIcon className="h-3.5 w-3.5" />}
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="internal-notes" className="text-sm font-medium">
                      Internal notes
                    </label>
                    <textarea
                      id="internal-notes"
                      rows={3}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Add follow-up context, call notes, or proposal status…"
                      className="mt-2 w-full rounded-2xl border border-fg/25 bg-bg px-4 py-3 text-sm placeholder:text-muted focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave()}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-fg px-6 text-sm font-semibold text-bg transition-colors hover:bg-accent hover:text-accent-fg disabled:opacity-60"
                    >
                      {saving ? 'Saving…' : 'Save changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
