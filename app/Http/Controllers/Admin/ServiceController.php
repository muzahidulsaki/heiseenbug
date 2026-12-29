<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Services/Index', [
            'services' => Service::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (Service $service) => [
                    'id' => $service->id,
                    'slug' => $service->slug,
                    'icon' => $service->icon,
                    'label' => $service->label,
                    'title' => $service->title,
                    'tagline' => $service->tagline,
                    'description' => $service->description,
                    'features' => $service->features ?? [],
                    'is_published' => (bool) $service->is_published,
                    'sort_order' => (int) $service->sort_order,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Service::create($this->validateService($request));

        return back()->with('success', 'Service created.');
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        $service->update($this->validateService($request, $service));

        return back()->with('success', 'Service updated.');
    }

    public function destroy(Service $service): RedirectResponse
    {
        $service->delete();

        return back()->with('success', 'Service deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateService(Request $request, ?Service $service = null): array
    {
        $slugInput = $request->string('slug')->trim()->toString();
        $slug = Str::slug($slugInput !== '' ? $slugInput : $request->string('title')->toString());

        $request->merge(['slug' => $slug]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::unique('services', 'slug')->ignore($service?->id),
            ],
            'icon' => ['required', 'string', 'max:100'],
            'label' => ['required', 'string', 'max:100'],
            'tagline' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:1000'],
            'features' => ['required', 'array', 'min:1'],
            'features.*' => ['required', 'string', 'max:255'],
            'is_published' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        $validated['features'] = array_values(array_filter(
            array_map(fn ($item) => trim((string) $item), $validated['features']),
            fn ($item) => $item !== ''
        ));
        $validated['is_published'] = $request->boolean('is_published', true);
        $validated['sort_order'] = (int) ($validated['sort_order'] ?? 0);

        return $validated;
    }
}
