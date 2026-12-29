<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactMessageController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = $request->string('search')->trim()->toString();

        $query = ContactMessage::query()->latest();

        if (in_array($status, ['unread', 'read', 'replied', 'archived'], true)) {
            $query->where('status', $status);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('service', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        }

        $counts = [
            'all' => ContactMessage::query()->count(),
            'unread' => ContactMessage::query()->where('status', 'unread')->count(),
            'read' => ContactMessage::query()->where('status', 'read')->count(),
            'replied' => ContactMessage::query()->where('status', 'replied')->count(),
            'archived' => ContactMessage::query()->where('status', 'archived')->count(),
        ];

        return Inertia::render('Admin/Messages/Index', [
            'messages' => $query->get()->map(fn (ContactMessage $message) => [
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'service' => $message->service,
                'message' => $message->message,
                'status' => $message->status,
                'notes' => $message->notes ?? '',
                'created_at' => $message->created_at?->toIso8601String(),
            ]),
            'counts' => $counts,
            'filters' => [
                'status' => $status ?: 'all',
                'search' => $search,
            ],
        ]);
    }

    public function update(Request $request, ContactMessage $contactMessage): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:unread,read,replied,archived'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $contactMessage->update($validated);

        return back()->with('success', 'Message updated.');
    }

    public function destroy(ContactMessage $contactMessage): RedirectResponse
    {
        $contactMessage->delete();

        return back()->with('success', 'Message deleted.');
    }
}
