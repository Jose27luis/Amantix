<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\News\TorresNewsSync;
use Illuminate\Console\Command;

class SyncTorresNewsCommand extends Command
{
    protected $signature = 'amantix:sync-torres-news {--completa : Revisa todas las noticias, no solo las que cambiaron}';

    protected $description = 'Trae las noticias de Torres Asociados y las publica en /noticias';

    public function handle(TorresNewsSync $sincronizador): int
    {
        $resultado = $sincronizador->sincronizar((bool) $this->option('completa'));

        $this->info(sprintf(
            'Creadas: %d · Actualizadas: %d · Sin cambios: %d · Retiradas: %d · Fallidas: %d',
            $resultado['creadas'],
            $resultado['actualizadas'],
            $resultado['sin_cambios'],
            $resultado['retiradas'],
            $resultado['fallidas'],
        ));

        return $resultado['fallidas'] > 0 ? self::FAILURE : self::SUCCESS;
    }
}
