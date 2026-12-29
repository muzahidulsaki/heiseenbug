<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\ContactMessageController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\VoucherController;
use App\Models\ContactMessage;
use App\Models\Project;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

Route::get('/', function () {
    $projects = Schema::hasTable('projects')
        ? Project::query()
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get()
            ->map->toPublicArray()
            ->all()
        : [];

    $services = Schema::hasTable('services')
        ? Service::query()
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map->toPublicArray()
            ->all()
        : [];

    return Inertia::render('Home', [
        'projects' => $projects,
        'services' => $services,
    ]);
})->name('home');

Route::post('/contact', function (Request $request) {
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|max:255',
        'service' => 'nullable|string|max:255',
        'message' => 'required|string|min:10',
    ]);

    ContactMessage::create($validated);

    return back()->with('success', 'Thank you! Your message has been received.');
})->name('contact.submit');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.submit');

    Route::middleware(['auth', 'admin'])->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('/messages', [ContactMessageController::class, 'index'])->name('messages.index');
        Route::patch('/messages/{contactMessage}', [ContactMessageController::class, 'update'])->name('messages.update');
        Route::delete('/messages/{contactMessage}', [ContactMessageController::class, 'destroy'])->name('messages.destroy');

        Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
        Route::post('/projects', [ProjectController::class, 'store'])->name('projects.store');
        Route::put('/projects/{project}', [ProjectController::class, 'update'])->name('projects.update');
        Route::delete('/projects/{project}', [ProjectController::class, 'destroy'])->name('projects.destroy');

        Route::get('/services', [ServiceController::class, 'index'])->name('services.index');
        Route::post('/services', [ServiceController::class, 'store'])->name('services.store');
        Route::put('/services/{service}', [ServiceController::class, 'update'])->name('services.update');
        Route::delete('/services/{service}', [ServiceController::class, 'destroy'])->name('services.destroy');

        Route::get('/vouchers', [VoucherController::class, 'index'])->name('vouchers.index');
        Route::post('/vouchers', [VoucherController::class, 'store'])->name('vouchers.store');
        Route::put('/vouchers/{voucher}', [VoucherController::class, 'update'])->name('vouchers.update');
        Route::delete('/vouchers/{voucher}', [VoucherController::class, 'destroy'])->name('vouchers.destroy');
        Route::get('/vouchers/{voucher}/print', [VoucherController::class, 'print'])->name('vouchers.print');
    });
});

// Temporary one-time setup route for cPanel without Terminal access.
// Remove this route after running it once on production.
Route::get('/setup-admin-once', function (Request $request) {
    abort_unless(hash_equals('heiseenbug-setup-2026', (string) $request->query('key', '')), 403);

    $output = [];

    Artisan::call('migrate', ['--force' => true]);
    $output[] = "=== MIGRATE ===\n".trim(Artisan::output());

    Artisan::call('db:seed', ['--force' => true]);
    $output[] = "=== DB:SEED ===\n".trim(Artisan::output());

    try {
        Artisan::call('storage:link');
        $output[] = "=== STORAGE:LINK ===\n".trim(Artisan::output());
    } catch (\Throwable $e) {
        $output[] = "=== STORAGE:LINK (skipped) ===\n".$e->getMessage();
    }

    Artisan::call('optimize:clear');
    $output[] = "=== OPTIMIZE:CLEAR ===\n".trim(Artisan::output());

    return response(implode("\n\n", $output), 200, ['Content-Type' => 'text/plain']);
});
