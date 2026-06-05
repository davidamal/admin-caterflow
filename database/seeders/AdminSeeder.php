<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = (string) env('ADMIN_SEED_EMAIL', 'admin@example.com');
        $password = (string) env('ADMIN_SEED_PASSWORD', 'password');
        $name = (string) env('ADMIN_SEED_NAME', 'Administrator');

        Admin::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'status' => true,
                'email_verified_at' => now(),
            ],
        );
    }
}
