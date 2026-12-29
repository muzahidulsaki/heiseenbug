import React, { useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import {
  FileDownIcon,
  PencilIcon,
  PlusIcon,
  ReceiptTextIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from 'lucide-react';
import { AdminLayout } from '../../../components/admin/AdminLayout';

export type VoucherStatus = 'paid' | 'partial' | 'unpaid' | 'draft';
export type VoucherCurrency = 'BDT' | 'USD' | 'EUR' | 'GBP';

export type VoucherItem = {
  service: string;
  description: string;
  qty: number;
  unit_price: number;
  amount?: number;
};

export type AdminVoucher = {
  id: number;
  voucher_number: string;
  issue_date: string;
  due_date: string | null;
  status: VoucherStatus;
  client_name: string;
  client_company: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  currency: VoucherCurrency;
  items: VoucherItem[];
  discount: number;
  tax_percent: number;
  subtotal: number;
  tax_amount: number;
  total: number;
  paid_amount: number;
  payment_method: string;
  notes: string;
};

type VouchersIndexProps = {
  vouchers: AdminVoucher[];
  nextVoucherNumber: string;
  serviceOptions: string[];
  filters: {
    status: string;
    search: string;
  };
  summary: {
    totalCount: number;
    paidCount: number;
    unpaidCount: number;
  };
};

const CURRENCY_SYMBOL: Record<VoucherCurrency, string> = {
  BDT: '৳',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const PAYMENT_METHODS = [
  'Bank Transfer',
  'bKash',
  'Nagad',
  'Cash',
  'Card',
  'Wise / Payoneer',
  'Other',
];

const STATUS_TABS: Array<{ key: 'all' | VoucherStatus; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'paid', label: 'Paid' },
  { key: 'partial', label: 'Partial' },
  { key: 'unpaid', label: 'Unpaid' },
  { key: 'draft', label: 'Draft' },
];

const STATUS_BADGE: Record<VoucherStatus, string> = {
  paid: 'bg-accent text-accent-fg border-fg',
  partial: 'bg-surface text-fg border-fg/40',
  unpaid: 'bg-danger/10 text-danger border-danger/40',
  draft: 'bg-bg text-muted border-fg/20',
};

function formatMoney(amount: number, currency: VoucherCurrency) {
  const symbol = CURRENCY_SYMBOL[currency] ?? '';
  return `${symbol}${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

type VoucherFormState = {
  voucher_number: string;
  issue_date: string;
  due_date: string;
  status: VoucherStatus;
  client_name: string;
  client_company: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  currency: VoucherCurrency;
  items: VoucherItem[];
  discount: number;
  tax_percent: number;
  paid_amount: number;
  payment_method: string;
  notes: string;
};

const INPUT =
  'mt-1.5 w-full rounded-2xl border border-fg/25 bg-bg px-4 py-2.5 text-sm placeholder:text-muted focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40';

export default function VouchersIndex({
  vouchers,
  nextVoucherNumber,
  serviceOptions,
  filters,
  summary,
}: VouchersIndexProps) {
  const [search, setSearch] = useState(filters.search ?? '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminVoucher | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<VoucherFormState>({
    voucher_number: nextVoucherNumber,
    issue_date: todayISO(),
    due_date: '',
    status: 'paid',
    client_name: '',
    client_company: '',
    client_email: '',
    client_phone: '',
    client_address: '',
    currency: 'BDT',
    items: [{ service: '', description: '', qty: 1, unit_price: 0 }],
    discount: 0,
    tax_percent: 0,
    paid_amount: 0,
    payment_method: 'Bank Transfer',
    notes: 'Thank you for choosing HeiSeenBug. For any support, reach us at info@heiseenbug.com.',
  });

  const liveTotals = useMemo(() => {
    const subtotal = form.items.reduce(
      (acc, item) => acc + (Number(item.qty) || 0) * (Number(item.unit_price) || 0),
      0
    );
    const discount = Math.min(Math.max(0, Number(form.discount) || 0), subtotal);
    const taxable = Math.max(0, subtotal - discount);
    const taxAmount = taxable * ((Number(form.tax_percent) || 0) / 100);
    const total = taxable + taxAmount;
    const paid =
      form.status === 'paid'
        ? total
        : form.status === 'partial'
        ? Math.min(Number(form.paid_amount) || 0, total)
        : 0;
    const due = Math.max(0, total - paid);
    return { subtotal, discount, taxAmount, total, paid, due };
  }, [form.items, form.discount, form.tax_percent, form.status, form.paid_amount]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      voucher_number: nextVoucherNumber,
      issue_date: todayISO(),
      due_date: '',
      status: 'paid',
      client_name: '',
      client_company: '',
      client_email: '',
      client_phone: '',
      client_address: '',
      currency: 'BDT',
      items: [{ service: '', description: '', qty: 1, unit_price: 0 }],
      discount: 0,
      tax_percent: 0,
      paid_amount: 0,
      payment_method: 'Bank Transfer',
      notes: 'Thank you for choosing HeiSeenBug. For any support, reach us at info@heiseenbug.com.',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (voucher: AdminVoucher) => {
    setEditing(voucher);
    setForm({
      voucher_number: voucher.voucher_number,
      issue_date: voucher.issue_date,
      due_date: voucher.due_date ?? '',
      status: voucher.status,
      client_name: voucher.client_name,
      client_company: voucher.client_company,
      client_email: voucher.client_email,
      client_phone: voucher.client_phone,
      client_address: voucher.client_address,
      currency: voucher.currency,
      items:
        voucher.items.length > 0
          ? voucher.items.map((item) => ({
              service: item.service,
              description: item.description ?? '',
              qty: Number(item.qty),
              unit_price: Number(item.unit_price),
            }))
          : [{ service: '', description: '', qty: 1, unit_price: 0 }],
      discount: voucher.discount,
      tax_percent: voucher.tax_percent,
      paid_amount: voucher.paid_amount,
      payment_method: voucher.payment_method || 'Bank Transfer',
      notes: voucher.notes,
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateItem = (idx: number, field: keyof VoucherItem, value: string | number) => {
    setForm((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, items: next };
    });
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { service: '', description: '', qty: 1, unit_price: 0 }],
    }));
  };

  const removeItem = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const applyFilter = (nextStatus: string, nextSearch: string) => {
    router.get(
      '/admin/vouchers',
      {
        status: nextStatus === 'all' ? undefined : nextStatus,
        search: nextSearch.trim() || undefined,
      },
      { preserveState: true, replace: true }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const payload = {
      ...form,
      due_date: form.due_date || null,
      items: form.items.map((i) => ({
        service: i.service,
        description: i.description,
        qty: Number(i.qty) || 1,
        unit_price: Number(i.unit_price) || 0,
      })),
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
      router.put(`/admin/vouchers/${editing.id}`, payload, options);
    } else {
      router.post('/admin/vouchers', payload, options);
    }
  };

  const handleDelete = (voucher: AdminVoucher) => {
    if (!window.confirm(`Delete voucher ${voucher.voucher_number} for ${voucher.client_name}?`)) {
      return;
    }
    router.delete(`/admin/vouchers/${voucher.id}`, { preserveScroll: true });
  };

  return (
    <AdminLayout
      title="Vouchers"
      label="// client billing & receipts"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-5 text-sm font-semibold text-bg transition-colors duration-150 hover:bg-accent hover:text-accent-fg"
        >
          <PlusIcon className="h-4 w-4" strokeWidth={2.5} />
          <span>New Voucher</span>
        </button>
      }
    >
      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[24px] border border-fg/15 bg-bg p-5">
          <p className="font-mono text-xs text-muted">// total issued</p>
          <p className="mt-2 font-display text-3xl font-bold">{summary.totalCount}</p>
        </div>
        <div className="rounded-[24px] border border-fg/15 bg-bg p-5">
          <p className="font-mono text-xs text-muted">// paid vouchers</p>
          <p className="mt-2 font-display text-3xl font-bold">{summary.paidCount}</p>
        </div>
        <div className="rounded-[24px] border border-fg/15 bg-bg p-5">
          <p className="font-mono text-xs text-muted">// pending / partial</p>
          <p className="mt-2 font-display text-3xl font-bold">{summary.unpaidCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = (filters.status || 'all') === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => applyFilter(tab.key, search)}
                className={`h-10 rounded-full border px-4 text-sm font-medium transition-colors duration-150 ${
                  active ? 'border-fg bg-fg text-bg' : 'border-fg/20 bg-bg hover:border-fg'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilter(filters.status, search);
          }}
          className="relative w-full lg:w-80"
        >
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search voucher #, client, company…"
            className="h-10 w-full rounded-full border border-fg/25 bg-bg pl-10 pr-4 text-sm placeholder:text-muted focus:border-fg focus:outline-none focus:ring-4 focus:ring-accent/40"
          />
        </form>
      </div>

      {/* Voucher List */}
      {vouchers.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-dashed border-fg/25 px-6 py-20 text-center">
          <ReceiptTextIcon className="mx-auto h-10 w-10 text-muted" strokeWidth={1.5} />
          <h2 className="mt-4 font-display text-xl font-bold">No vouchers yet</h2>
          <p className="mt-1 text-sm text-muted">
            Create your first branded HeiSeenBug service voucher and export it as a PDF.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-fg px-6 text-sm font-semibold text-bg hover:bg-accent hover:text-accent-fg"
          >
            <PlusIcon className="h-4 w-4" />
            Create Voucher
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {vouchers.map((voucher) => (
            <article
              key={voucher.id}
              className="flex flex-col gap-4 rounded-[24px] border border-fg/20 bg-bg p-5 transition-colors hover:border-fg sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-semibold">{voucher.voucher_number}</span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase ${
                      STATUS_BADGE[voucher.status]
                    }`}
                  >
                    {voucher.status}
                  </span>
                  <span className="font-mono text-xs text-muted">{voucher.issue_date}</span>
                </div>
                <p className="font-display text-lg font-bold tracking-tight">
                  {voucher.client_name}
                  {voucher.client_company && (
                    <span className="ml-2 font-sans text-sm font-normal text-muted">
                      — {voucher.client_company}
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-muted">
                  {voucher.items.map((i) => i.service).join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                <div className="text-left sm:text-right">
                  <p className="font-display text-xl font-bold tracking-tight">
                    {formatMoney(voucher.total, voucher.currency)}
                  </p>
                  {voucher.payment_method && (
                    <p className="font-mono text-[11px] text-muted">{voucher.payment_method}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/vouchers/${voucher.id}/print`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-semibold text-accent-fg transition-transform duration-150 hover:scale-[1.02]"
                  >
                    <FileDownIcon className="h-3.5 w-3.5" />
                    PDF / Print
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(voucher)}
                    aria-label={`Edit ${voucher.voucher_number}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/25 hover:border-fg hover:bg-fg hover:text-bg"
                  >
                    <PencilIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(voucher)}
                    aria-label={`Delete ${voucher.voucher_number}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/20 text-muted hover:border-danger hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2Icon className="h-3.5 w-3.5" />
                  </button>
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
          <div className="relative z-10 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border border-fg bg-bg p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted">
                  {editing ? '// edit voucher' : '// new service voucher'}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                  {editing ? editing.voucher_number : 'Create Client Voucher'}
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

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              {/* Voucher Meta */}
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="text-sm font-medium">Voucher # *</label>
                  <input
                    type="text"
                    required
                    value={form.voucher_number}
                    onChange={(e) => setForm({ ...form, voucher_number: e.target.value })}
                    className={`${INPUT} font-mono`}
                  />
                  {errors.voucher_number && (
                    <p className="mt-1 text-xs text-danger">{errors.voucher_number}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium">Issue Date *</label>
                  <input
                    type="date"
                    required
                    value={form.issue_date}
                    onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Status *</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as VoucherStatus })
                    }
                    className={INPUT}
                  >
                    <option value="paid">Paid</option>
                    <option value="partial">Partial Paid</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Currency *</label>
                  <select
                    value={form.currency}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value as VoucherCurrency })
                    }
                    className={INPUT}
                  >
                    <option value="BDT">BDT (৳)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              {/* Client Details */}
              <div className="rounded-2xl border border-fg/15 bg-surface/40 p-5">
                <p className="font-mono text-xs text-muted">// client details</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium">Client Name *</label>
                    <input
                      type="text"
                      required
                      value={form.client_name}
                      onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                      placeholder="e.g. Tanvir Ahmed"
                      className={INPUT}
                    />
                    {errors.client_name && (
                      <p className="mt-1 text-xs text-danger">{errors.client_name}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium">Company / Organization</label>
                    <input
                      type="text"
                      value={form.client_company}
                      onChange={(e) => setForm({ ...form, client_company: e.target.value })}
                      placeholder="e.g. Apex Retail Ltd."
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <input
                      type="email"
                      value={form.client_email}
                      onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                      placeholder="client@company.com"
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone</label>
                    <input
                      type="text"
                      value={form.client_phone}
                      onChange={(e) => setForm({ ...form, client_phone: e.target.value })}
                      placeholder="+880 1XXX-XXXXXX"
                      className={INPUT}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium">Address</label>
                    <input
                      type="text"
                      value={form.client_address}
                      onChange={(e) => setForm({ ...form, client_address: e.target.value })}
                      placeholder="Banani, Dhaka-1213, Bangladesh"
                      className={INPUT}
                    />
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Services & Deliverables *</p>
                  <button
                    type="button"
                    onClick={addItem}
                    className="font-mono text-xs underline underline-offset-4 hover:text-muted"
                  >
                    + Add service item
                  </button>
                </div>

                <datalist id="heiseenbug-services">
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt} />
                  ))}
                </datalist>

                <div className="mt-3 space-y-3">
                  {form.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid gap-3 rounded-2xl border border-fg/15 bg-surface/30 p-4 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-4">
                        <label className="font-mono text-[11px] text-muted">Service *</label>
                        <input
                          type="text"
                          list="heiseenbug-services"
                          required
                          value={item.service}
                          onChange={(e) => updateItem(idx, 'service', e.target.value)}
                          placeholder="AI & Automation / Web App"
                          className="mt-1 w-full rounded-xl border border-fg/20 bg-bg px-3 py-2 text-sm focus:border-fg focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="font-mono text-[11px] text-muted">Description</label>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => updateItem(idx, 'description', e.target.value)}
                          placeholder="Scope / milestone details"
                          className="mt-1 w-full rounded-xl border border-fg/20 bg-bg px-3 py-2 text-sm focus:border-fg focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <label className="font-mono text-[11px] text-muted">Qty</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          required
                          value={item.qty}
                          onChange={(e) => updateItem(idx, 'qty', Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-fg/20 bg-bg px-2.5 py-2 text-sm focus:border-fg focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="font-mono text-[11px] text-muted">
                          Rate ({CURRENCY_SYMBOL[form.currency]})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          value={item.unit_price}
                          onChange={(e) => updateItem(idx, 'unit_price', Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-fg/20 bg-bg px-3 py-2 text-sm focus:border-fg focus:outline-none"
                        />
                      </div>
                      <div className="flex items-end justify-end sm:col-span-1">
                        {form.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(idx)}
                            aria-label="Remove item"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/20 text-muted hover:border-danger hover:text-danger"
                          >
                            <XIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment, Discount, Tax & Live Summary */}
              <div className="grid gap-6 sm:grid-cols-12">
                <div className="space-y-4 sm:col-span-7">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium">Payment Method</label>
                      <select
                        value={form.payment_method}
                        onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                        className={INPUT}
                      >
                        {PAYMENT_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Due Date (optional)</label>
                      <input
                        type="date"
                        value={form.due_date}
                        onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                        className={INPUT}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-sm font-medium">
                        Discount ({CURRENCY_SYMBOL[form.currency]})
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.discount}
                        onChange={(e) => setForm({ ...form, discount: Number(e.target.value) || 0 })}
                        className={INPUT}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Tax / VAT (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={form.tax_percent}
                        onChange={(e) =>
                          setForm({ ...form, tax_percent: Number(e.target.value) || 0 })
                        }
                        className={INPUT}
                      />
                    </div>
                    {form.status === 'partial' && (
                      <div>
                        <label className="text-sm font-medium">Paid Amount</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={form.paid_amount}
                          onChange={(e) =>
                            setForm({ ...form, paid_amount: Number(e.target.value) || 0 })
                          }
                          className={INPUT}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium">Notes / Terms</label>
                    <textarea
                      rows={2}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className={INPUT}
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-fg bg-fg p-5 text-bg sm:col-span-5">
                  <div>
                    <p className="font-mono text-xs text-bg/60">// voucher summary</p>
                    <dl className="mt-4 space-y-2.5 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-bg/70">Subtotal</dt>
                        <dd className="font-mono">{formatMoney(liveTotals.subtotal, form.currency)}</dd>
                      </div>
                      {liveTotals.discount > 0 && (
                        <div className="flex justify-between">
                          <dt className="text-bg/70">Discount</dt>
                          <dd className="font-mono text-accent">
                            -{formatMoney(liveTotals.discount, form.currency)}
                          </dd>
                        </div>
                      )}
                      {liveTotals.taxAmount > 0 && (
                        <div className="flex justify-between">
                          <dt className="text-bg/70">Tax ({form.tax_percent}%)</dt>
                          <dd className="font-mono">
                            +{formatMoney(liveTotals.taxAmount, form.currency)}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-bg/20 pt-3 text-base font-bold">
                        <dt>Total</dt>
                        <dd className="font-mono text-accent">
                          {formatMoney(liveTotals.total, form.currency)}
                        </dd>
                      </div>
                      {liveTotals.due > 0 && (
                        <div className="flex justify-between text-xs text-bg/75">
                          <dt>Balance Due</dt>
                          <dd className="font-mono">{formatMoney(liveTotals.due, form.currency)}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              </div>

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
                  {submitting ? 'Saving…' : editing ? 'Update Voucher' : 'Save Voucher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
