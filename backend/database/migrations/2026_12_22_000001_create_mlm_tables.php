<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('crypto_wallets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('label', 80)->default('BEP20 Test Wallet');
            $table->string('address', 100)->unique();
            $table->string('network', 60)->default('BNB Smart Chain (BEP20)');
            $table->decimal('usdt_balance', 18, 6)->default(5000.000000);
            $table->decimal('bnb_balance', 18, 6)->default(1.500000);
            $table->boolean('is_connected')->default(true);
            $table->boolean('is_sandbox')->default(true);
            $table->timestamps();
        });

        Schema::create('deposits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('type', ['web3_usdt', 'manual_request']);
            $table->string('payment_method', 50)->default('USDT_BEP20');
            $table->string('payment_type', 50)->nullable();
            $table->decimal('amount_usdt', 18, 6)->default(0);
            $table->decimal('amount_inr', 18, 2);
            $table->string('tx_hash', 140)->nullable();
            $table->string('wallet_address', 100)->nullable();
            $table->string('proof_path', 255)->nullable();
            $table->enum('status', ['Completed', 'Pending', 'Rejected'])->default('Pending');
            $table->string('admin_remark', 255)->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'type', 'status']);
        });

        Schema::create('transfers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('from_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('to_user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('type', ['p2p_transfer', 'internal_convert']);
            $table->decimal('amount', 18, 2);
            $table->decimal('fee', 18, 2)->default(0);
            $table->enum('status', ['Completed', 'Failed'])->default('Completed');
            $table->string('remark', 255)->nullable();
            $table->timestamps();

            $table->index(['from_user_id', 'type']);
        });

        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->decimal('min_amount', 18, 2);
            $table->decimal('max_amount', 18, 2);
            $table->decimal('daily_roi_percent', 5, 2)->default(1.00);
            $table->decimal('direct_bonus_percent', 5, 2)->default(10.00);
            $table->decimal('capping_multiplier', 5, 2)->default(2.00);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('investments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('beneficiary_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('package_id')->nullable()->constrained('packages')->nullOnDelete();
            $table->string('package_name', 80);
            $table->decimal('amount', 18, 2);
            $table->decimal('daily_roi_percent', 5, 2)->default(1.00);
            $table->decimal('capping_multiplier', 5, 2)->default(2.00);
            $table->enum('status', ['Active', 'Completed'])->default('Active');
            $table->timestamps();

            $table->index(['beneficiary_id', 'status']);
        });

        Schema::create('withdrawals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('wallet_source', 40)->default('main_wallet');
            $table->decimal('amount_inr', 18, 2);
            $table->decimal('fee_inr', 18, 2);
            $table->decimal('net_inr', 18, 2);
            $table->decimal('amount_usdt', 18, 6);
            $table->string('destination_address', 100);
            $table->string('network', 60)->default('BNB Smart Chain (BEP20)');
            $table->string('tx_hash', 140)->nullable();
            $table->boolean('is_test_payout')->default(true);
            $table->enum('status', ['Pending', 'Completed', 'Rejected'])->default('Pending');
            $table->string('admin_remark', 255)->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
        });

        Schema::create('income_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('source_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('type', ['roi', 'direct', 'bonanza']);
            $table->decimal('amount', 18, 2);
            $table->string('remark', 255);
            $table->timestamps();

            $table->index(['user_id', 'type', 'created_at']);
        });

        Schema::create('support_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('ticket_number', 30)->unique();
            $table->string('name', 120);
            $table->string('email', 150);
            $table->string('subject', 200)->default('General Support');
            $table->text('description');
            $table->enum('status', ['Open', 'Pending', 'Waiting', 'Closed'])->default('Open');
            $table->timestamps();
        });

        Schema::create('ticket_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained('support_tickets')->cascadeOnDelete();
            $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
            $table->enum('sender_role', ['user', 'admin']);
            $table->text('message');
            $table->timestamps();
        });

        Schema::create('system_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 80)->unique();
            $table->text('value');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('system_settings');
        Schema::dropIfExists('ticket_messages');
        Schema::dropIfExists('support_tickets');
        Schema::dropIfExists('income_logs');
        Schema::dropIfExists('withdrawals');
        Schema::dropIfExists('investments');
        Schema::dropIfExists('packages');
        Schema::dropIfExists('transfers');
        Schema::dropIfExists('deposits');
        Schema::dropIfExists('crypto_wallets');
    }
};
