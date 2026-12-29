import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import {
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
  EyeIcon,
  EyeOffIcon,
} from 'lucide-react';
import { AdminLayout } from '../../../components/admin/AdminLayout';
import type { ProjectResult } from '../../../types/content';

type AdminProject = {
  id: number;
  slug: string;
  title: string;
  client: string;
  category: string;
  year: string;
  summary: string;
  image: string;
  challenge: string;
  solution: string;
  results: ProjectResult[];
  stack: string[];
  is_published: boolean;
  sort_order: number;
};

type ProjectsIndexProps = {
  projects: AdminProject[];
};

const CATEGORIES = [
  'AI',
  'Automation',
  'EdTech',
  'ERP',
  'AI & Automation',
  'FinTech',
  'Retail',
  'E-Commerce',
  'Pharma',
  'Startups',
];

type ProjectFormState = {
  title: string;
  slug: string;
  client: string;
  category: string;
  year: string;
  summary: string;
  image: string;
  image_file: File | null;
  challenge: string;
  solution: string;
  results: ProjectResult[];
  stackText: string;
  is_published: boolean;
  sort_order: number;
};

const EMPTY_FORM: ProjectFormState = {
  title: '',
  slug: '',
  client: '',
  category: 'AI',
  year: String(new Date().getFullYear()),
  summary: '',
  image: '',
  image_file: null,
  challenge: '',
  solution: '',
  results: [
    { value: '', label: '' },
    { value: '', label: '' },
  ],
  stackText: '',
  is_published: true,
  sort_order: 0,
};

const INPUT =
  'mt-1.5 w-full rounded-2xl border border-fg/25 bg-bg px-4 py-2.5 text-sm placeholder:text-muted focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40';

export default function ProjectsIndex({ projects }: ProjectsIndexProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sort_order: projects.length + 1,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (project: AdminProject) => {
    setEditing(project);
    setForm({
      title: project.title,
      slug: project.slug,
      client: project.client,
      category: project.category,
      year: project.year,
      summary: project.summary,
      image: project.image,
      image_file: null,
      challenge: project.challenge,
      solution: project.solution,
      results:
        project.results.length > 0
          ? project.results.map((r) => ({ ...r }))
          : [{ value: '', label: '' }],
      stackText: project.stack.join(', '),
      is_published: project.is_published,
      sort_order: project.sort_order,
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateResult = (index: number, field: 'value' | 'label', value: string) => {
    setForm((prev) => {
      const next = [...prev.results];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, results: next };
    });
  };

  const addResult = () => {
    setForm((prev) => ({
      ...prev,
      results: [...prev.results, { value: '', label: '' }],
    }));
  };

  const removeResult = (index: number) => {
    setForm((prev) => ({
      ...prev,
      results: prev.results.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const stack = form.stackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Record<string, any> = {
      title: form.title,
      slug: form.slug,
      client: form.client,
      category: form.category,
      year: form.year,
      summary: form.summary,
      image: form.image,
      challenge: form.challenge,
      solution: form.solution,
      results: form.results.filter((r) => r.value.trim() || r.label.trim()),
      stack,
      is_published: form.is_published ? 1 : 0,
      sort_order: form.sort_order,
    };

    if (form.image_file) {
      payload.image_file = form.image_file;
    }

    const url = editing ? `/admin/projects/${editing.id}` : '/admin/projects';
    if (editing) {
      payload._method = 'put';
    }

    router.post(url, payload, {
      forceFormData: true,
      preserveScroll: true,
      onError: (errs) => {
        setErrors(errs);
        setSubmitting(false);
      },
      onSuccess: () => {
        setSubmitting(false);
        setModalOpen(false);
      },
    });
  };

  const handleDelete = (project: AdminProject) => {
    if (!window.confirm(`Delete "${project.title}"? This will remove it from the portfolio.`)) {
      return;
    }
    router.delete(`/admin/projects/${project.id}`, { preserveScroll: true });
  };

  return (
    <AdminLayout
      title="Projects"
      label="// case studies"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-5 text-sm font-semibold text-bg transition-colors duration-150 hover:bg-accent hover:text-accent-fg"
        >
          <PlusIcon className="h-4 w-4" strokeWidth={2.5} />
          <span>New Project</span>
        </button>
      }
    >
      {projects.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-fg/25 px-6 py-20 text-center">
          <h2 className="font-display text-xl font-bold">No projects yet</h2>
          <p className="mt-1 text-sm text-muted">Add your first case study to display on the homepage.</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-fg px-6 text-sm font-semibold text-bg hover:bg-accent hover:text-accent-fg"
          >
            <PlusIcon className="h-4 w-4" />
            Add Project
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col overflow-hidden rounded-[28px] border border-fg/20 bg-bg transition-colors duration-150 hover:border-fg"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                    // no cover image
                  </div>
                )}
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="rounded-full border border-fg/20 bg-bg/90 px-3 py-1 font-mono text-xs font-medium backdrop-blur-sm">
                    {project.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-medium ${
                      project.is_published
                        ? 'bg-accent text-accent-fg'
                        : 'border border-fg/20 bg-bg/90 text-muted'
                    }`}
                  >
                    {project.is_published ? (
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

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-bold tracking-tight">{project.title}</h2>
                  <span className="font-mono text-xs text-muted">{project.year}</span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-muted">{project.client}</p>
                <p className="mt-3 line-clamp-2 text-sm text-muted">{project.summary}</p>

                {project.stack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-surface px-2.5 py-0.5 font-mono text-[11px] text-fg/80"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between gap-2 border-t border-fg/10 pt-4">
                  <span className="font-mono text-xs text-muted">order #{project.sort_order}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-fg/25 px-3.5 text-xs font-medium transition-colors hover:border-fg hover:bg-fg hover:text-bg"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
                      aria-label={`Delete ${project.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/20 text-muted transition-colors hover:border-danger hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2Icon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            className="fixed inset-0 bg-fg/50 backdrop-blur-sm"
            onClick={() => !submitting && setModalOpen(false)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-fg bg-bg p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted">
                  {editing ? '// edit case study' : '// new case study'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                  {editing ? editing.title : 'Create Project'}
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
                    placeholder="Sentinel Vision"
                    className={INPUT}
                  />
                  {errors.title && <p className="mt-1 text-xs text-danger">{errors.title}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Slug (optional)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="auto-generated from title"
                    className={INPUT}
                  />
                  {errors.slug && <p className="mt-1 text-xs text-danger">{errors.slug}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-sm font-medium">Client *</label>
                  <input
                    type="text"
                    required
                    value={form.client}
                    onChange={(e) => setForm({ ...form, client: e.target.value })}
                    placeholder="Kestrel Electronics"
                    className={INPUT}
                  />
                  {errors.client && <p className="mt-1 text-xs text-danger">{errors.client}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={INPUT}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Year *</label>
                  <input
                    type="text"
                    required
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026"
                    className={INPUT}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Summary *</label>
                <textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="One-line outcome summary…"
                  className={INPUT}
                />
                {errors.summary && <p className="mt-1 text-xs text-danger">{errors.summary}</p>}
              </div>

              {/* Cover Image */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Cover image URL / path</label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="/images/project.jpg or https://…"
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Or upload image</label>
                  <label className="mt-1.5 flex h-[42px] cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-fg/30 px-4 text-sm text-muted hover:border-fg hover:text-fg">
                    <UploadIcon className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {form.image_file ? form.image_file.name : 'Choose JPG/PNG/WebP (max 4MB)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        setForm({ ...form, image_file: e.target.files?.[0] ?? null })
                      }
                    />
                  </label>
                  {errors.image_file && (
                    <p className="mt-1 text-xs text-danger">{errors.image_file}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">Challenge *</label>
                  <textarea
                    rows={3}
                    required
                    value={form.challenge}
                    onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Solution *</label>
                  <textarea
                    rows={3}
                    required
                    value={form.solution}
                    onChange={(e) => setForm({ ...form, solution: e.target.value })}
                    className={INPUT}
                  />
                </div>
              </div>

              {/* Results Metrics */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Key results / metrics</label>
                  <button
                    type="button"
                    onClick={addResult}
                    className="font-mono text-xs underline underline-offset-4 hover:text-muted"
                  >
                    + Add metric
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {form.results.map((res, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={res.value}
                        onChange={(e) => updateResult(idx, 'value', e.target.value)}
                        placeholder="98.7%"
                        className="w-1/3 rounded-2xl border border-fg/25 bg-bg px-3.5 py-2 text-sm focus:border-fg focus:outline-none"
                      />
                      <input
                        type="text"
                        value={res.label}
                        onChange={(e) => updateResult(idx, 'label', e.target.value)}
                        placeholder="Detection accuracy"
                        className="flex-1 rounded-2xl border border-fg/25 bg-bg px-3.5 py-2 text-sm focus:border-fg focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeResult(idx)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-fg/20 text-muted hover:border-danger hover:text-danger"
                      >
                        <XIcon className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stack & Order */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium">Tech stack (comma separated)</label>
                  <input
                    type="text"
                    value={form.stackText}
                    onChange={(e) => setForm({ ...form, stackText: e.target.value })}
                    placeholder="PyTorch, OpenCV, FastAPI, PostgreSQL"
                    className={INPUT}
                  />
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

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-fg/15 bg-surface/50 px-4 py-3 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="h-4 w-4 accent-fg"
                />
                Published (visible on the live portfolio)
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
                  {submitting ? 'Saving…' : editing ? 'Update Project' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
