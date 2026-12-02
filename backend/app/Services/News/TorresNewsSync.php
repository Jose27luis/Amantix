<?php

declare(strict_types=1);

namespace App\Services\News;

use App\Enums\NewsStatus;
use App\Models\News;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class TorresNewsSync
{
    public const FUENTE = 'torres';

    public const NOMBRE = 'Torres Asociados';

    private const HOST = 'torresasociados.pe';

    private const LARGO_RESUMEN = 220;

    private const PESO_MAXIMO_IMAGEN = 8 * 1024 * 1024;

    private const PAGINAS_MAXIMAS = 200;

    public function __construct(
        private readonly NewsImageStore $imagenes,
        private readonly NewsHtmlSanitizer $html,
    ) {
    }

    public function sincronizar(bool $completa = false): array
    {
        $resultado = ['creadas' => 0, 'actualizadas' => 0, 'sin_cambios' => 0, 'retiradas' => 0, 'fallidas' => 0];
        $desde = $completa ? null : $this->ultimaActualizacion();
        $pagina = 1;

        do {
            $respuesta = $this->pedir('/noticias', array_filter([
                'pagina' => $pagina,
                'desde' => $desde,
            ], static fn (int|string|null $valor): bool => $valor !== null));

            $elementos = $respuesta['elementos'] ?? null;
            $paginas = (int) ($respuesta['paginas'] ?? 0);

            if (! is_array($elementos)) {
                throw new RuntimeException('Torres Asociados respondió sin la lista de noticias.');
            }

            foreach ($elementos as $elemento) {
                try {
                    $resultado[$this->aplicar(is_array($elemento) ? $elemento : [])]++;
                } catch (Throwable $error) {
                    $resultado['fallidas']++;
                    Log::warning('No se pudo importar una noticia de Torres Asociados.', [
                        'id' => is_array($elemento) ? ($elemento['id'] ?? null) : null,
                        'error' => $error->getMessage(),
                    ]);
                }
            }

            $pagina++;
        } while ($pagina <= $paginas && $pagina <= self::PAGINAS_MAXIMAS);

        $resultado['retiradas'] = $this->retirarAusentes();

        return $resultado;
    }

    private function aplicar(array $elemento): string
    {
        $id = $elemento['id'] ?? null;
        $datos = $elemento['noticia'] ?? null;
        $actualizada = $elemento['actualizadoEn'] ?? null;

        if (! is_string($id) || preg_match('/^[0-9a-f-]{36}$/', $id) !== 1 || ! is_array($datos) || ! is_string($actualizada)) {
            throw new RuntimeException('La noticia llegó incompleta.');
        }

        $actualizadaEn = $this->fecha($actualizada);
        $noticia = News::query()->where('fuente', self::FUENTE)->where('fuente_id', $id)->first();

        if ($noticia !== null && $noticia->fuente_actualizada_en?->equalTo($actualizadaEn) === true) {
            return 'sin_cambios';
        }

        $titulo = $this->texto($datos, 'titulo');
        $imagen = $datos['imagen'] ?? null;
        $urlImagen = is_array($imagen) && is_string($imagen['url'] ?? null) ? $imagen['url'] : '';
        $columnas = [
            'fuente' => self::FUENTE,
            'fuente_id' => $id,
            'fuente_url' => $this->urlPropia($this->texto($datos, 'url')),
            'fuente_actualizada_en' => $actualizadaEn,
            'titulo' => Str::limit($this->html->texto($titulo), 255, ''),
            'resumen' => Str::limit($this->html->texto($this->texto($datos, 'extracto')), self::LARGO_RESUMEN, '…'),
            'contenido' => $this->html->texto($this->texto($datos, 'contenidoTexto')),
            'contenido_html' => $this->html->limpiar($this->texto($datos, 'contenidoHtml')),
            'estado' => ($elemento['visible'] ?? false) === true ? NewsStatus::Publicada : NewsStatus::Borrador,
            'publicada_en' => $this->fecha($this->texto($datos, 'publicadaEn')),
        ];

        $anterior = $noticia?->imagen;
        $nuevaImagen = null;

        if ($noticia === null || $noticia->fuente_imagen !== $urlImagen) {
            $nuevaImagen = $this->descargarImagen($urlImagen);
            $columnas = [
                ...$columnas,
                'fuente_imagen' => $urlImagen,
                'imagen' => $nuevaImagen['archivo'],
                'imagen_ancho' => $nuevaImagen['ancho'],
                'imagen_alto' => $nuevaImagen['alto'],
            ];
        }

        try {
            if ($noticia === null) {
                News::query()->create([
                    ...$columnas,
                    'usuario_id' => null,
                    'slug' => $this->slugUnico($this->texto($datos, 'slug') ?: $titulo),
                ]);
            } else {
                $noticia->fill($columnas)->save();
            }
        } catch (Throwable $error) {
            if ($nuevaImagen !== null) {
                $this->imagenes->borrar($nuevaImagen['archivo']);
            }
            throw $error;
        }

        if ($nuevaImagen !== null && $anterior !== null) {
            $this->imagenes->borrar($anterior);
        }

        return $noticia === null ? 'creadas' : 'actualizadas';
    }

    private function retirarAusentes(): int
    {
        $ids = $this->pedir('/noticias/vigentes')['ids'] ?? null;

        if (! is_array($ids)) {
            throw new RuntimeException('Torres Asociados respondió sin la lista de noticias vigentes.');
        }

        $vigentes = array_values(array_filter($ids, 'is_string'));
        $retiradas = 0;

        News::query()
            ->where('fuente', self::FUENTE)
            ->whereNotIn('fuente_id', $vigentes)
            ->get()
            ->each(function (News $noticia) use (&$retiradas): void {
                $imagen = $noticia->imagen;
                $noticia->delete();
                $this->imagenes->borrar($imagen);
                $retiradas++;
            });

        return $retiradas;
    }

    private function pedir(string $ruta, array $parametros = []): array
    {
        $token = (string) config('services.torres.token');

        if ($token === '') {
            throw new RuntimeException('Falta TORRES_TOKEN_EXPORTACION en el .env.');
        }

        $datos = Http::withToken($token)
            ->acceptJson()
            ->timeout(30)
            ->retry(2, 1000)
            ->get(rtrim((string) config('services.torres.url'), '/').$ruta, $parametros)
            ->throw()
            ->json();

        return is_array($datos) ? $datos : [];
    }

    private function descargarImagen(string $url): array
    {
        $this->urlPropia($url);

        $respuesta = Http::timeout(30)->retry(2, 1000)->get($url)->throw();
        $contenido = $respuesta->body();

        if ($contenido === '' || strlen($contenido) > self::PESO_MAXIMO_IMAGEN) {
            throw new RuntimeException('La imagen de la noticia está vacía o pesa más de 8 MB.');
        }

        return $this->imagenes->guardarContenido($contenido);
    }

    private function urlPropia(string $url): string
    {
        $partes = parse_url($url);

        if (! is_array($partes) || ($partes['scheme'] ?? '') !== 'https' || ($partes['host'] ?? '') !== self::HOST) {
            throw new RuntimeException('La dirección no es de '.self::HOST.'.');
        }

        return $url;
    }

    private function ultimaActualizacion(): ?string
    {
        $ultima = News::query()->where('fuente', self::FUENTE)->max('fuente_actualizada_en');

        return is_string($ultima)
            ? Carbon::parse($ultima, (string) config('app.timezone'))->utc()->format('Y-m-d\TH:i:s\Z')
            : null;
    }

    private function fecha(string $valor): Carbon
    {
        return Carbon::parse($valor)->setTimezone((string) config('app.timezone'))->startOfSecond();
    }

    private function texto(array $datos, string $campo): string
    {
        $valor = $datos[$campo] ?? null;

        return is_string($valor) ? $valor : '';
    }

    private function slugUnico(string $origen): string
    {
        $base = rtrim(Str::limit(Str::slug($origen), 120, ''), '-');
        $base = $base === '' ? 'noticia' : $base;
        $slug = $base;
        $contador = 2;

        while (News::query()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$contador;
            $contador++;
        }

        return $slug;
    }
}
