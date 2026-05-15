<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Account;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Admin User
        $admin = User::create([
            'name' => 'Admin EcoBank',
            'email' => 'admin@ecobank.fr',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
        ]);

        // Regular User
        $user = User::create([
            'name' => 'Jean Dupont',
            'email' => 'jean.dupont@gmail.com',
            'password' => Hash::make('password123'),
            'role' => 'user',
        ]);

        // Create accounts for Jean
        Account::create([
            'user_id' => $user->id,
            'account_number' => 'FR76' . strtoupper(bin2hex(random_bytes(5))),
            'balance' => 1500.00,
            'type' => 'checking',
            'status' => 'active',
        ]);

        Account::create([
            'user_id' => $user->id,
            'account_number' => 'FR76' . strtoupper(bin2hex(random_bytes(5))),
            'balance' => 5000.00,
            'type' => 'savings',
            'status' => 'active',
        ]);
    }
}
