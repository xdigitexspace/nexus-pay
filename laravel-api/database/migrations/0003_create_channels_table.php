<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('channels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            // Type: "till" (M-Pesa Buy Goods) or "bank_account" (bank transfer)
            $table->enum('channel_type', ['till', 'bank_account']);
            $table->string('channel_name');        // Friendly label e.g. "Main Branch Till"
            $table->string('account_number');      // Till number or bank account number
            $table->string('account_name');        // Business / account holder name
            // Bank account fields (null for till)
            $table->string('bank_name')->nullable();
            $table->string('bank_code')->nullable();
            $table->boolean('is_default')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('channels'); }
};
