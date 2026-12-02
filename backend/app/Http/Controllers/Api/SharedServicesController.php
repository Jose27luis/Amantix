<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class SharedServicesController extends Controller
{
    private const MAXIMO_DETALLES = 8;

    public function index(): JsonResponse
    {
        $base = rtrim((string) config('app.url'), '/');

        $elementos = Product::query()
            ->where('visible', true)
            ->orderBy('orden')
            ->get()
            ->map(fn (Product $producto): array => [
                'slug' => $producto->slug,
                'nombre' => $producto->nombre,
                'resumen' => Str::limit((string) $producto->descripcion_corta, 400, ''),
                'detalles' => $this->detalles($producto),
                'url' => $base.'/productos/'.$producto->slug,
            ])
            ->values();

        return response()
            ->json(['elementos' => $elementos])
            ->header('Cache-Control', 'public, max-age=3600');
    }

    private function detalles(Product $producto): array
    {
        $funcionalidades = is_array($producto->funcionalidades) ? $producto->funcionalidades : [];

        return collect($funcionalidades)
            ->map(fn (mixed $funcionalidad): string => is_array($funcionalidad) ? trim((string) ($funcionalidad['titulo'] ?? '')) : '')
            ->filter(fn (string $titulo): bool => $titulo !== '')
            ->map(fn (string $titulo): string => Str::limit($titulo, 160, ''))
            ->take(self::MAXIMO_DETALLES)
            ->values()
            ->all();
    }
}
