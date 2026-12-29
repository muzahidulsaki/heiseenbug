import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import {
  BoxesIcon,
  BrainCircuitIcon,
  EyeIcon,
  EyeOffIcon,
  GraduationCapIcon,
  LandmarkIcon,
  PencilIcon,
  PillIcon,
  PlusIcon,
  RocketIcon,
  ShoppingCartIcon,
  StoreIcon,
  Trash2Icon,
  WorkflowIcon,
  XIcon,
} from 'lucide-react';
import { AdminLayout } from '../../../components/admin/AdminLayout';

type AdminService = {
  id: number;
  slug: string;
  icon: string;
  label: string;
  title: string;
  tagline: string;
  description: string;
  features: string[];
  is_published: boolean;
  sort_order: number;
};

type ServicesIndexProps = {
  services: AdminService[];
};

const ICON_OPTIONS = [
  { key: 'ai-automation', name: 'AI & Automation', Icon: BrainCircuitIcon },
  { key: 'edtech', name: 'EdTech', Icon: GraduationCapIcon },
  { key: 'fintech', name: 'FinTech', Icon: LandmarkIcon },
  { key: 'retail', name: 'Retail', Icon: StoreIcon },
  { key: 'ecommerce', name: 'E-Commerce', Icon: ShoppingCartIcon },
  { key: 'pharma', name: 'Pharma', Icon: PillIcon },
  { key: 'startups', name: 'Startups', Icon: RocketIcon },
  { key: 'automation', name: 'Workflow', Icon: WorkflowIcon },
  { key: 'erp', name: 'ERP / Systems', Icon: BoxesIcon },
];

const ICON_MAP = Object.fromEntries(ICON_OPTIONS.map((o) => [o.key, o.Icon]));

type ServiceFormState = {
  title: string;
  slug: string;
  icon: string;
  label: string;
  tagline: string;
  description: string;
  features: string[];
  is_published: boolean;
  sort_order: number;
};

const EMPTY_FORM: ServiceFormState = {
  title: '',
  slug: '',
  icon: 'ai-automation',
  label: '// ',
  tagline: '',
  description: '',
  features: ['', '', ''],
  is_published: true,
  sort_order: 0,
};

const INPUT =
  'mt-1.5 w-full rounded-2xl border border-fg/25 bg-bg px-4 py-2.5 text-sm placeholder:text-muted focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40';

export default function ServicesIndex({ services }: ServicesIndexProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminService | null>(null);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sort_order: services.length + 1,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (service: AdminService) => {
    setEditing(service);
    setForm({
      title: service.title,
      slug: service.slug,
      icon: service.icon || 'ai-automation',
      label: service.label,
      tagline: service.tagline,
      description: service.description,
      features: service.features.length > 0 ? [...service.features] : [''],
      is_published: service.is_published,
      sort_order: service.sort_order,
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateFeature = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.features];
      next[index] = value;
      return { ...prev, features: next };
    });
  };

  const addFeature = () => {
    setForm((prev) => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeature = (index: number) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const payload = {
      title: form.title,
      slug: form.slug,
      icon: form.icon,
      label: form.label,
      tagline: form.tagline,
      description: form.description,
      features: form.features.map((f) => f.trim()).filter(Boolean),
      is_published: form.is_published,
      sort_order: form.sort_order,
    };

    const options = {
      preserveScroll: true,
      onError: (errs: Record<string, string>) => {
        setErrors(errs);
        setSubmitting(false);
      },
      onSuccess: () => {
        setSubmitting(false);
        setModalOpen(false);
      },
    };

    if (editing) {
      router.put(`/admin/services/${editing.id}`, payload, options);
    } else {
      router.post('/admin/services', payload, options);
    }
  };

  const handleDelete = (service: AdminService) => {
    if (!window.confirm(`Delete "${service.title}"? This will remove it from the homepage.`)) {
      return;
    }
    router.delete(`/admin/services/${service.id}`, { preserveScroll: true });
  };

  return (
    <AdminLayout
      title="Services"
      label="// capabilities & industries"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-5 text-sm font-semibold text-bg transition-colors duration-150 hover:bg-accent hover:text-accent-fg"
        >
          <PlusIcon className="h-4 w-4" strokeWidth={2.5} />
          <span>New Service</span>
        </button>
      }
    >
      {services.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-fg/25 px-6 py-20 text-center">
          <h2 className="font-display text-xl font-bold">No services yet</h2>
          <p className="mt-1 text-sm text-muted">Add your service offerings to showcase them on the site.</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-fg px-6 text-sm font-semibold text-bg hover:bg-accent hover:text-accent-fg"
          >
            <PlusIcon className="h-4 w-4" />
            Add Service
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => {
            const Icon = ICON_MAP[service.icon] ?? BrainCircuitIcon;
            return (
              <article
                key={service.id}
                className="flex flex-col rounded-[28px] border border-fg/20 bg-bg p-6 transition-colors duration-150 hover:border-fg"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-fg">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="font-mono text-xs text-muted">{service.label}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                        service.is_published
                          ? 'bg-accent text-accent-fg'
                          : 'border border-fg/20 text-muted'
                      }`}
                    >
                      {service.is_published ? (
                        <>
                          <EyeIcon className="h-3 w-3" /> live
                        </>
                      ) : (
                        <>
                          <EyeOffIcon className="h-3 w-3" /> draft
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <h2 className="mt-6 font-display text-2xl font-bold tracking-tight">
                  {service.title}
                </h2>
                <p className="mt-1 text-sm font-medium">{service.tagline}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {service.description}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-fg/10 pt-4 text-xs text-muted">
                  {service.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center justify-between gap-2 pt-6">
                  <span className="font-mono text-xs text-muted">order #{service.sort_order}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(service)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-fg/25 px-3.5 text-xs font-medium transition-colors hover:border-fg hover:bg-fg hover:text-bg"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(service)}
                      aria-label={`Delete ${service.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/20 text-muted transition-colors hover:border-danger hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2Icon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            className="fixed inset-0 bg-fg/50 backdrop-blur-sm"
            onClick={() => !submitting && setModalOpen(false)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-fg bg-bg p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted">
                  {editing ? '// edit service' : '// new service'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                  {editing ? editing.title : 'Create Service'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-fg/20 hover:border-fg"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="AI & Automation"
                    className={INPUT}
                  />
                  {errors.title && <p className="mt-1 text-xs text-danger">{errors.title}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Mono Label *</label>
                  <input
                    type="text"
                    required
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="// ai & automation"
                    className={INPUT}
                  />
                  {errors.label && <p className="mt-1 text-xs text-danger">{errors.label}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-sm font-medium">Icon *</label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className={INPUT}
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Slug (optional)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="auto-generated"
                    className={INPUT}
                  />
                  {errors.slug && <p className="mt-1 text-xs text-danger">{errors.slug}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Sort order</label>
                  <input
                    type="number"
                    min={0}
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: Number(e.target.value) || 0 })
                    }
                    className={INPUT}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Tagline *</label>
                <input
                  type="text"
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="Intelligent workflows that scale."
                  className={INPUT}
                />
                {errors.tagline && <p className="mt-1 text-xs text-danger">{errors.tagline}</p>}
              </div>

              <div>
                <label className="text-sm font-medium">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={INPUT}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-danger">{errors.description}</p>
                )}
              </div>

              {/* Features List */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Key features *</label>
                  <button
                    type="button"
                    onClick={addFeature}
                    className="font-mono text-xs underline underline-offset-4 hover:text-muted"
                  >
                    + Add feature
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {form.features.map((feat, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={feat}
                        onChange={(e) => updateFeature(idx, e.target.value)}
                        placeholder={`Feature ${idx + 1}`}
                        className="flex-1 rounded-2xl border border-fg/25 bg-bg px-3.5 py-2 text-sm focus:border-fg focus:outline-none"
                      />
                      {form.features.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFeature(idx)}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-fg/20 text-muted hover:border-danger hover:text-danger"
                        >
                          <XIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {errors.features && (
                  <p className="mt-1 text-xs text-danger">{errors.features}</p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-fg/15 bg-surface/50 px-4 py-3 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="h-4 w-4 accent-fg"
                />
                Published (visible on the live website)
              </label>

              <div className="flex justify-end gap-3 border-t border-fg/15 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 rounded-full border border-fg/25 px-5 text-sm font-medium hover:border-fg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 rounded-full bg-fg px-6 text-sm font-semibold text-bg transition-colors hover:bg-accent hover:text-accent-fg disabled:opacity-60"
                >
                  {submitting ? 'Saving…' : editing ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
