<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'icon',
        'label',
        'title',
        'tagline',
        'description',
        'features',
        'is_published',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'features' => 'array',
            'is_published' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * Format the service for the public services UI.
     *
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->icon ?: $this->slug,
            'slug' => $this->slug,
            'label' => $this->label,
            'title' => $this->title,
            'tagline' => $this->tagline,
            'description' => $this->description,
            'features' => $this->features ?? [],
        ];
    }
}
