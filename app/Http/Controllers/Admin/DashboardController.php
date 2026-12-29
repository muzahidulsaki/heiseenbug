<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\Project;
use App\Models\Service;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'unreadMessages' => ContactMessage::query()->where('status', 'unread')->count(),
                'totalMessages' => ContactMessage::query()->count(),
                'publishedProjects' => Project::query()->where('is_published', true)->count(),
                'totalProjects' => Project::query()->count(),
                'publishedServices' => Service::query()->where('is_published', true)->count(),
                'totalServices' => Service::query()->count(),
            ],
            'recentMessages' => ContactMessage::query()
                ->latest()
                ->take(6)
                ->get()
                ->map(fn (ContactMessage $message) => [
                    'id' => $message->id,
                    'name' => $message->name,
                    'email' => $message->email,
                    'service' => $message->service,
                    'message' => $message->message,
                    'status' => $message->status,
                    'created_at' => $message->created_at?->toIso8601String(),
                ]),
            'recentProjects' => Project::query()
                ->orderBy('sort_order')
                ->orderByDesc('id')
                ->take(5)
                ->get()
                ->map(fn (Project $project) => [
                    'id' => $project->id,
                    'title' => $project->title,
                    'client' => $project->client,
                    'category' => $project->category,
                    'year' => $project->year,
                    'is_published' => $project->is_published,
                ]),
        ]);
    }
}
