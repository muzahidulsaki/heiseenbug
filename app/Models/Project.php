<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'title',
        'client',
        'category',
        'year',
        'summary',
        'image',
        'challenge',
        'solution',
        'results',
        'stack',
        'is_published',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'results' => 'array',
            'stack' => 'array',
            'is_published' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * Format the project for the public portfolio UI.
     *
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->slug,
            'title' => $this->title,
            'client' => $this->client,
            'category' => $this->category,
            'year' => $this->year,
            'summary' => $this->summary,
            'image' => $this->image,
            'challenge' => $this->challenge,
            'solution' => $this->solution,
            'results' => $this->results ?? [],
            'stack' => $this->stack ?? [],
        ];
    }
}
