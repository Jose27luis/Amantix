<?php

declare(strict_types=1);

namespace App\Services\Partners;

use App\Services\News\NewsHtmlSanitizer;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class TorresServicesClient
{
    private const CLAVE_VIGENTE = 'aliados.torres.servicios';

    private const CLAVE_RESPALDO = 'aliados.torres.servicios.respaldo';

    private const SEGUNDOS_VIGENCIA = 3600;

    private const SEGUNDOS_REINTENTO = 300;

    private const SEGUNDOS_ESPERA = 5;

    private const MAXIMO_SERVICIOS = 6;

    private const MAXIMO_DETALLES = 8;

    private const DOMINIO = 'torresasociados.pe';

    public function __construct(private readonly NewsHtmlSanitizer $limpiador)
    {
    }

    public function servicios(): array
    {
        $vigentes = Cache::get(self::CLAVE_VIGENTE);

        if (is_array($vigentes)) {
            return $vigentes;
        }

        $traidos = $this->traer();

        if ($traidos === null) {
            $respaldo = Cache::get(self::CLAVE_RESPALDO);
            $servicios = is_array($respaldo) ? $respaldo : [];
            Cache::put(self::CLAVE_VIGENTE, $servicios, self::SEGUNDOS_REINTENTO);

            return $servicios;
        }

        Cache::put(self::CLAVE_VIGENTE, $traidos, self::SEGUNDOS_VIGENCIA);
        Cache::forever(self::CLAVE_RESPALDO, $traidos);

        return $traidos;
    }

    private function traer(): ?array
    {
        $base = rtrim((string) config('services.torres.url'), '/');

        try {
            $respuesta = Http::acceptJson()->timeout(self::SEGUNDOS_ESPERA)->get($base.'/servicios');
        } catch (Throwable $error) {
            Log::warning('No se pudieron traer los servicios de Torres Asociados.', ['error' => $error->getMessage()]);

            return null;
        }

        $elementos = $respuesta->successful() ? $respuesta->json('elementos') : null;

        if (! is_array($elementos)) {
            Log::warning('Respuesta inválida de servicios de Torres Asociados.', ['estado' => $respuesta->status()]);

            return null;
        }

        return collect($elementos)
            ->map(fn (mixed $elemento): ?array => $this->servicio($elemento))
            ->filter()
            ->take(self::MAXIMO_SERVICIOS)
            ->values()
            ->all();
    }

    private function servicio(mixed $elemento): ?array
    {
        if (! is_array($elemento)) {
            return null;
        }

        $slug = $this->cadena($elemento['slug'] ?? null, 80);
        $nombre = $this->cadena($elemento['nombre'] ?? null, 120);
        $resumen = $this->cadena($elemento['resumen'] ?? null, 400);
        $url = $this->direccion($elemento['url'] ?? null);

        if ($slug === null || $nombre === null || $resumen === null || $url === null || preg_match('/^[a-z0-9-]+$/', $slug) !== 1) {
            return null;
        }

        $detalles = collect(is_array($elemento['detalles'] ?? null) ? $elemento['detalles'] : [])
            ->map(fn (mixed $detalle): ?string => $this->cadena($detalle, 160))
            ->filter()
            ->take(self::MAXIMO_DETALLES)
            ->values()
            ->all();

        return [
            'slug' => $slug,
            'nombre' => $nombre,
            'resumen' => $resumen,
            'detalles' => $detalles,
            'url' => $url,
        ];
    }

    private function cadena(mixed $valor, int $maximo): ?string
    {
        if (! is_string($valor)) {
            return null;
        }

        $limpio = $this->limpiador->texto(strip_tags($valor));

        return $limpio === '' ? null : Str::limit($limpio, $maximo, '');
    }

    private function direccion(mixed $valor): ?string
    {
        if (! is_string($valor) || filter_var($valor, FILTER_VALIDATE_URL) === false) {
            return null;
        }

        $partes = parse_url($valor);
        $host = strtolower((string) ($partes['host'] ?? ''));

        if (($partes['scheme'] ?? '') !== 'https' || preg_replace('/^www\./', '', $host) !== self::DOMINIO) {
            return null;
        }

        return $valor;
    }
}
