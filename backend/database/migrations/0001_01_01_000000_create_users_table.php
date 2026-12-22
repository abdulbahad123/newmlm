<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('uid', 20)->unique();
            $table->string('username', 50)->unique();
            $table->string('first_name', 80);
            $table->string('last_name', 80);
            $table->string('email')->unique();
            $table->string('mobile', 30)->nullable();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->enum('role', ['user', 'admin'])->default('user');
            $table->foreignId('sponsor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('wallet_address', 100)->nullable();
            $table->enum('status', ['Active', 'Inactive', 'Suspended'])->default('Inactive');
            $table->decimal('package_value', 18, 2)->default(0);
            $table->decimal('main_wallet', 18, 2)->default(0);
            $table->decimal('fund_wallet', 18, 2)->default(0);
            $table->decimal('roi_income', 18, 2)->default(0);
            $table->decimal('direct_income', 18, 2)->default(0);
            $table->decimal('tour_reward', 18, 2)->default(0);
            $table->decimal('capping_limit', 18, 2)->default(0);
            $table->decimal('capping_earned', 18, 2)->default(0);
            $table->timestamp('activated_at')->nullable();
            $table->rememberToken();
            $table->timestamps();

            $table->index(['sponsor_id', 'status']);
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
