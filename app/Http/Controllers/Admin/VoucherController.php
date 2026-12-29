<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\Voucher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VoucherController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = $request->string('search')->trim()->toString();

        $query = Voucher::query()->latest('issue_date')->latest('id');

        if (in_array($status, ['paid', 'partial', 'unpaid', 'draft'], true)) {
            $query->where('status', $status);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('voucher_number', 'like', "%{$search}%")
                    ->orWhere('client_name', 'like', "%{$search}%")
                    ->orWhere('client_company', 'like', "%{$search}%")
                    ->orWhere('client_email', 'like', "%{$search}%");
            });
        }

        return Inertia::render('Admin/Vouchers/Index', [
            'vouchers' => $query->get()->map(fn (Voucher $voucher) => $this->serializeVoucher($voucher)),
            'nextVoucherNumber' => Voucher::nextVoucherNumber(),
            'serviceOptions' => Service::query()
                ->orderBy('sort_order')
                ->pluck('title')
                ->all(),
            'filters' => [
                'status' => $status ?: 'all',
                'search' => $search,
            ],
            'summary' => [
                'totalCount' => Voucher::query()->count(),
                'paidCount' => Voucher::query()->where('status', 'paid')->count(),
                'unpaidCount' => Voucher::query()->whereIn('status', ['unpaid', 'partial'])->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $voucher = Voucher::create($this->validateVoucher($request));

        return back()->with('success', "Voucher {$voucher->voucher_number} created.");
    }

    public function update(Request $request, Voucher $voucher): RedirectResponse
    {
        $voucher->update($this->validateVoucher($request, $voucher));

        return back()->with('success', "Voucher {$voucher->voucher_number} updated.");
    }

    public function destroy(Voucher $voucher): RedirectResponse
    {
        $number = $voucher->voucher_number;
        $voucher->delete();

        return back()->with('success', "Voucher {$number} deleted.");
    }

    public function print(Voucher $voucher): Response
    {
        return Inertia::render('Admin/Vouchers/Print', [
            'voucher' => $this->serializeVoucher($voucher),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validateVoucher(Request $request, ?Voucher $voucher = null): array
    {
        $voucherNumber = trim($request->string('voucher_number')->toString());
        if ($voucherNumber === '') {
            $voucherNumber = Voucher::nextVoucherNumber();
        }
        $request->merge(['voucher_number' => $voucherNumber]);

        $validated = $request->validate([
            'voucher_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('vouchers', 'voucher_number')->ignore($voucher?->id),
            ],
            'issue_date' => ['required', 'date'],
            'due_date' => ['nullable', 'date'],
            'status' => ['required', 'in:paid,partial,unpaid,draft'],
            'client_name' => ['required', 'string', 'max:255'],
            'client_company' => ['nullable', 'string', 'max:255'],
            'client_email' => ['nullable', 'email', 'max:255'],
            'client_phone' => ['nullable', 'string', 'max:50'],
            'client_address' => ['nullable', 'string', 'max:1000'],
            'currency' => ['required', 'in:BDT,USD,EUR,GBP'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.service' => ['required', 'string', 'max:255'],
            'items.*.description' => ['nullable', 'string', 'max:500'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'tax_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'paid_amount' => ['nullable', 'numeric', 'min:0'],
            'payment_method' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $items = array_values(array_map(function (array $item): array {
            $qty = round((float) $item['qty'], 2);
            $unitPrice = round((float) $item['unit_price'], 2);

            return [
                'service' => trim((string) $item['service']),
                'description' => trim((string) ($item['description'] ?? '')),
                'qty' => $qty,
                'unit_price' => $unitPrice,
                'amount' => round($qty * $unitPrice, 2),
            ];
        }, $validated['items']));

        $subtotal = round(array_sum(array_column($items, 'amount')), 2);
        $discount = min(round((float) ($validated['discount'] ?? 0), 2), $subtotal);
        $taxable = max(0, $subtotal - $discount);
        $taxPercent = round((float) ($validated['tax_percent'] ?? 0), 2);
        $taxAmount = round($taxable * ($taxPercent / 100), 2);
        $total = round($taxable + $taxAmount, 2);

        $paidAmount = match ($validated['status']) {
            'paid' => $total,
            'unpaid', 'draft' => 0.0,
            default => min(round((float) ($validated['paid_amount'] ?? 0), 2), $total),
        };

        return [
            'voucher_number' => $validated['voucher_number'],
            'issue_date' => $validated['issue_date'],
            'due_date' => ($validated['due_date'] ?? null) ?: null,
            'status' => $validated['status'],
            'client_name' => $validated['client_name'],
            'client_company' => $validated['client_company'] ?? null,
            'client_email' => $validated['client_email'] ?? null,
            'client_phone' => $validated['client_phone'] ?? null,
            'client_address' => $validated['client_address'] ?? null,
            'currency' => $validated['currency'],
            'items' => $items,
            'discount' => $discount,
            'tax_percent' => $taxPercent,
            'subtotal' => $subtotal,
            'tax_amount' => $taxAmount,
            'total' => $total,
            'paid_amount' => $paidAmount,
            'payment_method' => $validated['payment_method'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeVoucher(Voucher $voucher): array
    {
        return [
            'id' => $voucher->id,
            'voucher_number' => $voucher->voucher_number,
            'issue_date' => $voucher->issue_date?->format('Y-m-d'),
            'due_date' => $voucher->due_date?->format('Y-m-d'),
            'status' => $voucher->status,
            'client_name' => $voucher->client_name,
            'client_company' => $voucher->client_company ?? '',
            'client_email' => $voucher->client_email ?? '',
            'client_phone' => $voucher->client_phone ?? '',
            'client_address' => $voucher->client_address ?? '',
            'currency' => $voucher->currency,
            'items' => $voucher->items ?? [],
            'discount' => (float) $voucher->discount,
            'tax_percent' => (float) $voucher->tax_percent,
            'subtotal' => (float) $voucher->subtotal,
            'tax_amount' => (float) $voucher->tax_amount,
            'total' => (float) $voucher->total,
            'paid_amount' => (float) $voucher->paid_amount,
            'payment_method' => $voucher->payment_method ?? '',
            'notes' => $voucher->notes ?? '',
        ];
    }
}
