<?php

declare(strict_types=1);

namespace App\Services\Billing;

use App\Enums\ReceivableStatus;
use App\Enums\SubscriptionStatus;
use App\Models\Product;
use App\Models\Subscription;
use Illuminate\Support\Facades\DB;

class SystemBreakdown
{
    public function resumen(): array
    {
        $clientes = Subscription::query()
            ->where('estado', '!=', SubscriptionStatus::Baja)
            ->groupBy('producto_id')
            ->selectRaw('producto_id, COUNT(DISTINCT empresa_id) as clientes, SUM(estado = ?) as suspendidos', [SubscriptionStatus::Suspendida->value])
            ->get()
            ->keyBy('producto_id');

        $estados = array_map(static fn (ReceivableStatus $estado): string => $estado->value, ReceivableStatus::cobrables());

        $deudas = DB::table('cuentas_por_cobrar as c')
            ->join('suscripciones as s', 's.id', '=', 'c.suscripcion_id')
            ->whereIn('c.estado', $estados)
            ->groupBy('s.producto_id')
            ->selectRaw(
                's.producto_id, SUM(c.monto - c.monto_pagado) as por_cobrar, COUNT(DISTINCT c.empresa_id) as deudores, '
                .'SUM(CASE WHEN c.vence < ? THEN c.monto - c.monto_pagado ELSE 0 END) as vencido, '
                .'COUNT(DISTINCT CASE WHEN c.vence < ? THEN c.empresa_id END) as morosos',
                [today()->toDateString(), today()->toDateString()],
            )
            ->get()
            ->keyBy('producto_id');

        return Product::query()
            ->orderBy('id')
            ->get()
            ->map(fn (Product $producto): array => [
                'id' => $producto->id,
                'nombre' => $producto->nombre,
                'clientes' => (int) ($clientes[$producto->id]->clientes ?? 0),
                'suspendidos' => (int) ($clientes[$producto->id]->suspendidos ?? 0),
                'por_cobrar' => round((float) ($deudas[$producto->id]->por_cobrar ?? 0), 2),
                'deudores' => (int) ($deudas[$producto->id]->deudores ?? 0),
                'vencido' => round((float) ($deudas[$producto->id]->vencido ?? 0), 2),
                'morosos' => (int) ($deudas[$producto->id]->morosos ?? 0),
            ])
            ->filter(fn (array $sistema): bool => $sistema['clientes'] > 0 || $sistema['por_cobrar'] > 0)
            ->values()
            ->all();
    }
}
