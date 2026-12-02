<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('noticias', function (Blueprint $table): void {
            $table->string('titulo', 255)->change();
            $table->longText('contenido_html')->nullable()->after('contenido');
            $table->string('fuente', 20)->nullable()->after('usuario_id');
            $table->string('fuente_id', 64)->nullable()->after('fuente');
            $table->string('fuente_url', 500)->nullable()->after('fuente_id');
            $table->string('fuente_imagen', 500)->nullable()->after('fuente_url');
            $table->timestamp('fuente_actualizada_en')->nullable()->after('fuente_imagen');

            $table->unique(['fuente', 'fuente_id']);
        });
    }

    public function down(): void
    {
        Schema::table('noticias', function (Blueprint $table): void {
            $table->dropUnique(['fuente', 'fuente_id']);
            $table->dropColumn(['contenido_html', 'fuente', 'fuente_id', 'fuente_url', 'fuente_imagen', 'fuente_actualizada_en']);
            $table->string('titulo', 160)->change();
        });
    }
};
