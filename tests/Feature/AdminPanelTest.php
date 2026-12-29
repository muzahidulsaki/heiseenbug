<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\Project;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_admin_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/messages')->assertRedirect('/admin/login');
        $this->get('/admin/projects')->assertRedirect('/admin/login');
        $this->get('/admin/services')->assertRedirect('/admin/login');
    }

    public function test_non_admin_users_cannot_login_to_admin(): void
    {
        User::factory()->create([
            'email' => 'member@example.com',
            'password' => 'secret123',
            'is_admin' => false,
        ]);

        $this->post('/admin/login', [
            'email' => 'member@example.com',
            'password' => 'secret123',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_admin_can_login_and_view_dashboard(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@heiseenbug.com',
            'password' => 'password',
            'is_admin' => true,
        ]);

        $this->post('/admin/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertRedirect('/admin');

        $this->assertAuthenticatedAs($admin);
        $this->get('/admin')->assertOk();
    }

    public function test_admin_can_manage_contact_messages(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $message = ContactMessage::create([
            'name' => 'Ada Lovelace',
            'email' => 'ada@example.com',
            'service' => 'AI & Automation',
            'message' => 'We need help automating invoice processing.',
            'status' => 'unread',
        ]);

        $this->actingAs($admin)
            ->get('/admin/messages')
            ->assertOk();

        $this->actingAs($admin)
            ->patch("/admin/messages/{$message->id}", [
                'status' => 'replied',
                'notes' => 'Scheduled discovery call for Tuesday.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('contact_messages', [
            'id' => $message->id,
            'status' => 'replied',
            'notes' => 'Scheduled discovery call for Tuesday.',
        ]);

        $this->actingAs($admin)
            ->delete("/admin/messages/{$message->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('contact_messages', ['id' => $message->id]);
    }

    public function test_admin_can_crud_projects(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->post('/admin/projects', [
                'title' => 'Quantum Ledger',
                'client' => 'Nova Bank',
                'category' => 'FinTech',
                'year' => '2026',
                'summary' => 'Automated reconciliation engine.',
                'image' => '/demo.jpg',
                'challenge' => 'Manual reconciliation took 4 days.',
                'solution' => 'Built real-time matching pipeline.',
                'results' => [
                    ['value' => '99.9%', 'label' => 'Accuracy'],
                ],
                'stack' => ['Laravel', 'React'],
                'is_published' => true,
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $project = Project::query()->where('slug', 'quantum-ledger')->firstOrFail();

        $this->actingAs($admin)
            ->put("/admin/projects/{$project->id}", [
                'title' => 'Quantum Ledger v2',
                'slug' => 'quantum-ledger',
                'client' => 'Nova Bank',
                'category' => 'FinTech',
                'year' => '2026',
                'summary' => 'Updated reconciliation engine.',
                'image' => '/demo.jpg',
                'challenge' => 'Manual reconciliation took 4 days.',
                'solution' => 'Built real-time matching pipeline.',
                'results' => [
                    ['value' => '99.9%', 'label' => 'Accuracy'],
                ],
                'stack' => ['Laravel', 'React'],
                'is_published' => true,
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('projects', ['title' => 'Quantum Ledger v2']);

        $this->actingAs($admin)
            ->delete("/admin/projects/{$project->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('projects', ['id' => $project->id]);
    }

    public function test_admin_can_crud_services(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->post('/admin/services', [
                'title' => 'Cloud DevOps',
                'icon' => 'erp',
                'label' => '// devops',
                'tagline' => 'Zero-downtime infrastructure.',
                'description' => 'CI/CD pipelines and Kubernetes orchestration.',
                'features' => ['Automated CI/CD', 'Observability'],
                'is_published' => true,
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $service = Service::query()->where('slug', 'cloud-devops')->firstOrFail();

        $this->actingAs($admin)
            ->put("/admin/services/{$service->id}", [
                'title' => 'Cloud & DevOps',
                'slug' => 'cloud-devops',
                'icon' => 'erp',
                'label' => '// devops',
                'tagline' => 'Zero-downtime infrastructure.',
                'description' => 'Updated description.',
                'features' => ['Automated CI/CD', 'Observability'],
                'is_published' => true,
                'sort_order' => 1,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('services', ['title' => 'Cloud & DevOps']);

        $this->actingAs($admin)
            ->delete("/admin/services/{$service->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('services', ['id' => $service->id]);
    }
}
