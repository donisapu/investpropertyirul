<?php

namespace App\Http\Controllers;

use App\Models\DeveloperProject;
use App\Models\DeveloperProjectImage;
use App\Models\Partner;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PublicProjectController extends Controller
{
    public function show(string $slug)
    {
        $project = DeveloperProject::where('slug', $slug)->firstOrFail();
        $gallery = DeveloperProjectImage::where('project_id', $project->id)->pluck('image_path');

        $url = fn (?string $path) => $path ? Storage::url($path) : null;

        return Inertia::render('Projects/Show', [
            'project' => [
                'title' => $project->title,
                'type' => $project->type,
                'status' => $project->status,
                'location' => $project->location,
                'description' => $project->description,
                'description_1' => $project->description_1,
                'description_2' => $project->description_2,
                'description_3' => $project->description_3,
                'youtube_id' => self::youtubeId($project->youtube_url),
                'banner_url' => $url($project->banner_image),
                'highlights' => collect([$project->highlight_path, $project->highlight_1_path])->filter()->map($url)->values(),
                'gallery' => $gallery->filter()->map($url)->values(),
            ],
            'partners' => Partner::all(),
        ]);
    }

    private static function youtubeId(?string $url): ?string
    {
        return preg_match('/(?:youtube\.com\/(?:.*[?&]v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/', (string) $url, $m)
            ? $m[1]
            : null;
    }
}
