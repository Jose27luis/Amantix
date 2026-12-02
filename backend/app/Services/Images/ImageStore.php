<?php

declare(strict_types=1);

namespace App\Services\Images;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

abstract class ImageStore
{
    public const DISCO = 'local';

    private const FIRMAS = [
        'jpg' => ["\xFF\xD8\xFF"],
        'png' => ["\x89PNG\r\n\x1A\n"],
        'webp' => ['RIFF'],
    ];

    abstract protected function carpeta(): string;

    public function guardar(UploadedFile $archivo): array
    {
        $contenido = file_get_contents($archivo->getRealPath());

        return $this->guardarContenido($contenido === false ? '' : $contenido);
    }

    public function guardarContenido(string $contenido): array
    {
        $extension = $this->detectarTipo(substr($contenido, 0, 12));
        $medidas = @getimagesizefromstring($contenido);

        if ($medidas === false || $medidas[0] < 200 || $medidas[1] < 200) {
            throw ValidationException::withMessages(['imagen' => 'La imagen debe medir al menos 200 × 200 px.']);
        }

        $nombre = Str::uuid()->toString().'.'.$extension;
        Storage::disk(self::DISCO)->put($this->ruta($nombre), $contenido);

        return [
            'archivo' => $nombre,
            'ancho' => (int) $medidas[0],
            'alto' => (int) $medidas[1],
        ];
    }

    public function borrar(string $nombre): void
    {
        Storage::disk(self::DISCO)->delete($this->ruta($nombre));
    }

    public function ruta(string $nombre): string
    {
        return $this->carpeta().'/'.basename($nombre);
    }

    public function existe(string $nombre): bool
    {
        return preg_match('/^[0-9a-f-]{36}\.(jpg|png|webp)$/', $nombre) === 1
            && Storage::disk(self::DISCO)->exists($this->ruta($nombre));
    }

    public function rutaAbsoluta(string $nombre): string
    {
        return Storage::disk(self::DISCO)->path($this->ruta($nombre));
    }

    private function detectarTipo(string $cabecera): string
    {
        foreach (self::FIRMAS as $extension => $firmas) {
            foreach ($firmas as $firma) {
                if (str_starts_with($cabecera, $firma) && ($extension !== 'webp' || substr($cabecera, 8, 4) === 'WEBP')) {
                    return $extension;
                }
            }
        }

        throw ValidationException::withMessages(['imagen' => 'La imagen debe ser JPG, PNG o WEBP.']);
    }
}
