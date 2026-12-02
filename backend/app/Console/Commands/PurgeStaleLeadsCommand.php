<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Enums\LeadStatus;
use App\Models\Lead;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;

class PurgeStaleLeadsCommand extends Command
{
    private const MESES = 12;

    protected $signature = 'amantix:purge-stale-leads';

    protected $description = 'Borra las solicitudes que no terminaron en contrato y llevan 12 meses sin movimiento';

    public function handle(): int
    {
        $borradas = 0;

        Lead::query()
            ->whereNull('empresa_id')
            ->where('estado', '!=', LeadStatus::Ganado->value)
            ->where('updated_at', '<', now()->subMonths(self::MESES))
            ->chunkById(200, function (Collection $leads) use (&$borradas): void {
                foreach ($leads as $lead) {
                    $lead->delete();
                    $borradas++;
                }
            });

        $this->info("Solicitudes borradas: {$borradas}");

        return self::SUCCESS;
    }
}
