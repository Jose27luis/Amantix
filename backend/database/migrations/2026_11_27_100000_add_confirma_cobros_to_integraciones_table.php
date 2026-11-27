<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('integraciones', function (Blueprint $table): void {
            $table->boolean('confirma_cobros')->default(false)->after('activo');
        });
    }

    public function down(): void
    {
        Schema::table('integraciones', function (Blueprint $table): void {
            $table->dropColumn('confirma_cobros');
        });
    }
};
