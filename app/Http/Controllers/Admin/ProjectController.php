<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Projects/Index', [
            'projects' => Project::query()
                ->orderBy('sort_order')
                ->orderByDesc('id')
                ->get()
                ->map(fn (Project $project) => [
                    'id' => $project->id,
                    'slug' => $project->slug,
                    'title' => $project->title,
                    'client' => $project->client,
                    'category' => $project->category,
                    'year' => $project->year,
                    'summary' => $project->summary,
                    'image' => $project->image,
                    'challenge' => $project->challenge,
                    'solution' => $project->solution,
                    'results' => $project->results ?? [],
                    'stack' => $project->stack ?? [],
                    'is_published' => (bool) $project->is_published,
                    'sort_order' => (int) $project->sort_order,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateProject($request);

        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('projects', 'public');
            $data['image'] = '/storage/'.$path;
        }

        unset($data['image_file']);

        Project::create($data);

        return back()->with('success', 'Project created.');
    }

    public function update(Request $request, Project $project): RedirectResponse
    {
        $data = $this->validateProject($request, $project);

        if ($request->hasFile('image_file')) {
            if (str_starts_with((string) $project->image, '/storage/projects/')) {
                Storage::disk('public')->delete(Str::after($project->image, '/storage/'));
            }
            $path = $request->file('image_file')->store('projects', 'public');
            $data['image'] = '/storage/'.$path;
        } elseif (empty($data['image'])) {
            $data['image'] = $project->image;
        }

        unset($data['image_file']);

        $project->update($data);

        return back()->with('success', 'Project updated.');
    }

    public function destroy(Project $project): RedirectResponse
    {
        if (str_starts_with((string) $project->image, '/storage/projects/')) {
            Storage::disk('public')->delete(Str::after($project->image, '/storage/'));
        }

        $project->delete();

        return back()->with('success', 'Project deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateProject(Request $request, ?Project $project = null): array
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
                Rule::unique('projects', 'slug')->ignore($project?->id),
            ],
            'client' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'year' => ['required', 'string', 'max:10'],
            'summary' => ['required', 'string', 'max:1000'],
            'image' => ['nullable', 'string', 'max:500'],
            'image_file' => ['nullable', 'image', 'max:4096'],
            'challenge' => ['required', 'string'],
            'solution' => ['required', 'string'],
            'results' => ['nullable', 'array'],
            'results.*.value' => ['required_with:results', 'string', 'max:100'],
            'results.*.label' => ['required_with:results', 'string', 'max:255'],
            'stack' => ['nullable', 'array'],
            'stack.*' => ['string', 'max:100'],
            'is_published' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        $validated['image'] = $validated['image'] ?? '';
        $validated['results'] = array_values(array_filter(
            $validated['results'] ?? [],
            fn ($item) => trim((string) ($item['value'] ?? '')) !== '' || trim((string) ($item['label'] ?? '')) !== ''
        ));
        $validated['stack'] = array_values(array_filter(
            array_map(fn ($tag) => trim((string) $tag), $validated['stack'] ?? []),
            fn ($tag) => $tag !== ''
        ));
        $validated['is_published'] = $request->boolean('is_published', true);
        $validated['sort_order'] = (int) ($validated['sort_order'] ?? 0);

        return $validated;
    }
}
