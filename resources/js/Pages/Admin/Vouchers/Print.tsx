import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeftIcon, PrinterIcon, SparklesIcon } from 'lucide-react';
import { BugMark } from '../../../components/brand/BugMark';
import { contactDetails } from '../../../data/navigation';
import type { AdminVoucher, VoucherCurrency } from './Index';

type VoucherPrintProps = {
  voucher: AdminVoucher;
};

const CURRENCY_SYMBOL: Record<VoucherCurrency, string> = {
  BDT: '৳',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function formatMoney(amount: number, currency: VoucherCurrency) {
  const symbol = CURRENCY_SYMBOL[currency] ?? '';
  return `${symbol}${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDisplayDate(dateStr: string | null) {
  if (!dateStr) return '—';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function VoucherPrint({ voucher }: VoucherPrintProps) {
  const [darkHeader, setDarkHeader] = useState(true);
  const balanceDue = Math.max(0, voucher.total - voucher.paid_amount);

  const statusMeta = {
    paid: { label: 'PAID', bg: '#C6F432', color: '#0A0A0A' },
    partial: { label: 'PARTIAL PAID', bg: '#FEF3C7', color: '#92400E' },
    unpaid: { label: 'UNPAID', bg: '#FEE2E2', color: '#991B1B' },
    draft: { label: 'DRAFT', bg: '#E5E5E5', color: '#525252' },
  }[voucher.status];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#EDEDED] py-8 px-4 text-[#0A0A0A] print:bg-white print:p-0">
      <Head title={`Voucher-${voucher.voucher_number}-${voucher.client_name.replace(/\s+/g, '_')}`} />

      {/* Top Action Bar (Hidden in PDF / Print) */}
      <div className="mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 rounded-full border border-black/15 bg-white px-5 py-3 shadow-sm print:hidden">
        <Link
          href="/admin/vouchers"
          className="inline-flex items-center gap-2 text-sm font-medium text-black/80 hover:text-black"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Vouchers
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDarkHeader((v) => !v)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-black/20 px-4 text-xs font-medium hover:border-black"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            {darkHeader ? 'Clean White Header' : 'Signature Dark Header'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0A0A0A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#C6F432] hover:text-[#0A0A0A]"
          >
            <PrinterIcon className="h-4 w-4" />
            Download PDF / Print
          </button>
        </div>
      </div>

      {/* A4 Voucher Sheet */}
      <div className="voucher-sheet mx-auto flex min-h-[297mm] w-full max-w-[210mm] flex-col overflow-hidden rounded-[24px] bg-white shadow-xl print:min-h-[297mm] print:max-w-none print:rounded-none print:shadow-none">
        {/* Header */}
        <header
          className={`px-10 py-9 sm:px-12 ${
            darkHeader
              ? 'bg-[#0A0A0A] text-[#FAFAFA]'
              : 'border-b-2 border-[#0A0A0A] bg-white text-[#0A0A0A]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3.5">
                <BugMark
                  className={`h-9 w-16 ${darkHeader ? 'text-[#C6F432]' : 'text-[#0A0A0A]'}`}
                />
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-tight">
                    HeiSeenBug
                  </h1>
                  <p
                    className={`font-mono text-[11px] ${
                      darkHeader ? 'text-[#A6A6A6]' : 'text-[#525252]'
                    }`}
                  >
                    // AI, Automation &amp; Custom Software Engineering
                  </p>
                </div>
              </div>

              <div
                className={`mt-5 space-y-0.5 text-xs ${
                  darkHeader ? 'text-[#D4D4D4]' : 'text-[#525252]'
                }`}
              >
                <p>{contactDetails.email} · {contactDetails.phone}</p>
                <p>Dhaka, Bangladesh · heiseenbug.com</p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span
                className="inline-block rounded-full px-3.5 py-1 font-mono text-[11px] font-bold tracking-wider"
                style={{ backgroundColor: statusMeta.bg, color: statusMeta.color }}
              >
                {statusMeta.label}
              </span>
              <p
                className={`mt-3 font-mono text-[11px] uppercase tracking-widest ${
                  darkHeader ? 'text-[#A6A6A6]' : 'text-[#525252]'
                }`}
              >
                Service Voucher
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight">
                {voucher.voucher_number}
              </p>
            </div>
          </div>
        </header>

        {/* Accent Bar */}
        <div className="h-1.5 w-full bg-[#C6F432]" />

        {/* Body */}
        <div className="flex flex-1 flex-col px-10 py-9 sm:px-12">
          {/* Client & Meta Grid */}
          <div className="grid grid-cols-1 gap-8 border-b border-black/10 pb-8 sm:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#525252]">
                // Billed To
              </p>
              <h2 className="mt-2 font-display text-xl font-bold text-[#0A0A0A]">
                {voucher.client_name}
              </h2>
              {voucher.client_company && (
                <p className="text-sm font-semibold text-[#262626]">{voucher.client_company}</p>
              )}
              <div className="mt-2 space-y-0.5 text-sm text-[#525252]">
                {voucher.client_email && <p>{voucher.client_email}</p>}
                {voucher.client_phone && <p>{voucher.client_phone}</p>}
                {voucher.client_address && <p>{voucher.client_address}</p>}
              </div>
            </div>

            <div className="sm:text-right">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#525252]">
                // Voucher Details
              </p>
              <dl className="mt-2.5 space-y-1.5 text-sm">
                <div className="flex justify-between gap-4 sm:justify-end">
                  <dt className="text-[#525252]">Issue Date:</dt>
                  <dd className="font-mono font-medium text-[#0A0A0A]">
                    {formatDisplayDate(voucher.issue_date)}
                  </dd>
                </div>
                {voucher.due_date && (
                  <div className="flex justify-between gap-4 sm:justify-end">
                    <dt className="text-[#525252]">Due Date:</dt>
                    <dd className="font-mono font-medium text-[#0A0A0A]">
                      {formatDisplayDate(voucher.due_date)}
                    </dd>
                  </div>
                )}
                {voucher.payment_method && (
                  <div className="flex justify-between gap-4 sm:justify-end">
                    <dt className="text-[#525252]">Payment Method:</dt>
                    <dd className="font-medium text-[#0A0A0A]">{voucher.payment_method}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 sm:justify-end">
                  <dt className="text-[#525252]">Currency:</dt>
                  <dd className="font-mono font-medium text-[#0A0A0A]">{voucher.currency}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-8">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[#0A0A0A] font-mono text-[11px] uppercase tracking-wider text-[#525252]">
                  <th className="py-3 pr-3">#</th>
                  <th className="py-3 pr-4">Service &amp; Description</th>
                  <th className="py-3 px-3 text-right">Qty</th>
                  <th className="py-3 px-3 text-right">Rate</th>
                  <th className="py-3 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-sm">
                {voucher.items.map((item, index) => {
                  const lineAmount =
                    item.amount !== undefined
                      ? item.amount
                      : Number(item.qty) * Number(item.unit_price);
                  return (
                    <tr key={index}>
                      <td className="py-4 pr-3 align-top font-mono text-xs text-[#525252]">
                        {String(index + 1).padStart(2, '0')}
                      </td>
                      <td className="py-4 pr-4 align-top">
                        <p className="font-semibold text-[#0A0A0A]">{item.service}</p>
                        {item.description && (
                          <p className="mt-0.5 text-xs leading-relaxed text-[#525252]">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-3 align-top text-right font-mono text-[#262626]">
                        {item.qty}
                      </td>
                      <td className="py-4 px-3 align-top text-right font-mono text-[#262626]">
                        {formatMoney(item.unit_price, voucher.currency)}
                      </td>
                      <td className="py-4 pl-3 align-top text-right font-mono font-semibold text-[#0A0A0A]">
                        {formatMoney(lineAmount, voucher.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Box */}
          <div className="mt-8 flex justify-end">
            <div className="w-full max-w-xs space-y-2.5 text-sm">
              <div className="flex justify-between text-[#525252]">
                <span>Subtotal</span>
                <span className="font-mono text-[#0A0A0A]">
                  {formatMoney(voucher.subtotal, voucher.currency)}
                </span>
              </div>

              {voucher.discount > 0 && (
                <div className="flex justify-between text-[#525252]">
                  <span>Discount</span>
                  <span className="font-mono text-[#0A0A0A]">
                    -{formatMoney(voucher.discount, voucher.currency)}
                  </span>
                </div>
              )}

              {voucher.tax_amount > 0 && (
                <div className="flex justify-between text-[#525252]">
                  <span>Tax / VAT ({voucher.tax_percent}%)</span>
                  <span className="font-mono text-[#0A0A0A]">
                    +{formatMoney(voucher.tax_amount, voucher.currency)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between rounded-2xl bg-[#0A0A0A] px-4 py-3 text-white">
                <span className="font-display text-sm font-semibold">Grand Total</span>
                <span className="font-mono text-lg font-bold text-[#C6F432]">
                  {formatMoney(voucher.total, voucher.currency)}
                </span>
              </div>

              {voucher.paid_amount > 0 && (
                <div className="flex justify-between pt-1 text-xs text-[#525252]">
                  <span>Amount Paid</span>
                  <span className="font-mono font-semibold text-[#0A0A0A]">
                    {formatMoney(voucher.paid_amount, voucher.currency)}
                  </span>
                </div>
              )}

              {balanceDue > 0 && (
                <div className="flex justify-between text-xs font-semibold text-[#B91C1C]">
                  <span>Balance Due</span>
                  <span className="font-mono">{formatMoney(balanceDue, voucher.currency)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Notes & Signature Footer */}
          <div className="mt-auto pt-12">
            {voucher.notes && (
              <div className="rounded-2xl border border-black/10 bg-[#FAFAFA] px-5 py-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#525252]">
                  // Notes &amp; Terms
                </p>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#404040]">
                  {voucher.notes}
                </p>
              </div>
            )}

            <div className="mt-10 flex items-end justify-between gap-6 border-t border-black/10 pt-6">
              <div className="text-xs text-[#525252]">
                <p className="font-mono text-[11px]">// Official Service Voucher</p>
                <p className="mt-1">Generated by HeiSeenBug Control Center</p>
              </div>

              <div className="text-right">
                <div className="ml-auto flex items-center justify-end gap-2">
                  <BugMark className="h-5 w-10 text-[#0A0A0A]/80" />
                  <span className="font-display text-sm font-bold">HeiSeenBug</span>
                </div>
                <div className="mt-2 h-px w-44 bg-black/30" />
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#525252]">
                  Authorized Signature
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center font-mono text-xs text-black/50 print:hidden">
        Tip: Click “Download PDF / Print” and choose “Save as PDF” with “Background graphics” enabled.
      </p>
    </div>
  );
}
