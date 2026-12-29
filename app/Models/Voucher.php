<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Voucher extends Model
{
    use HasFactory;

    protected $fillable = [
        'voucher_number',
        'issue_date',
        'due_date',
        'status',
        'client_name',
        'client_company',
        'client_email',
        'client_phone',
        'client_address',
        'currency',
        'items',
        'discount',
        'tax_percent',
        'subtotal',
        'tax_amount',
        'total',
        'paid_amount',
        'payment_method',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'date:Y-m-d',
            'due_date' => 'date:Y-m-d',
            'items' => 'array',
            'discount' => 'float',
            'tax_percent' => 'float',
            'subtotal' => 'float',
            'tax_amount' => 'float',
            'total' => 'float',
            'paid_amount' => 'float',
        ];
    }

    public static function nextVoucherNumber(): string
    {
        $year = now()->format('Y');
        $prefix = "HSB-{$year}-";

        $latest = static::query()
            ->where('voucher_number', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('voucher_number');

        $nextSeq = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $nextSeq = ((int) $matches[1]) + 1;
        }

        return $prefix.str_pad((string) $nextSeq, 4, '0', STR_PAD_LEFT);
    }
}
