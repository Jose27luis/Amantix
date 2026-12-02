<?php

declare(strict_types=1);

namespace App\Services\News;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMText;

class NewsHtmlSanitizer
{
    private const ETIQUETAS = [
        'div', 'section', 'p', 'h2', 'h3', 'ul', 'ol', 'li', 'span', 'strong', 'em', 'b', 'i', 'a', 'br',
        'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'figure', 'figcaption', 'blockquote',
    ];

    private const PROHIBIDAS = [
        'script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'select', 'textarea',
        'link', 'meta', 'svg', 'math', 'template', 'noscript', 'img', 'video', 'audio', 'source', 'base',
    ];

    private const ATRIBUTOS = [
        'th' => ['scope', 'colspan', 'rowspan'],
        'td' => ['colspan', 'rowspan'],
        'ol' => ['start'],
    ];

    private const EMOJIS = '/[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B00}-\x{2BFF}\x{2300}-\x{23FF}\x{FE0F}\x{200D}\x{20E3}\x{E0020}-\x{E007F}]/u';

    public function limpiar(string $html): string
    {
        $documento = new DOMDocument('1.0', 'UTF-8');
        $errores = libxml_use_internal_errors(true);
        $documento->loadHTML(
            '<?xml encoding="UTF-8"><div id="raiz">'.$html.'</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET,
        );
        libxml_clear_errors();
        libxml_use_internal_errors($errores);

        $raiz = $documento->getElementById('raiz');

        if (! $raiz instanceof DOMElement) {
            return '';
        }

        $this->limpiarHijos($raiz);

        $salida = '';
        foreach (iterator_to_array($raiz->childNodes) as $hijo) {
            $salida .= (string) $documento->saveHTML($hijo);
        }

        return trim($salida);
    }

    public function texto(string $texto): string
    {
        $limpio = preg_replace(self::EMOJIS, '', $texto) ?? $texto;
        $limpio = preg_replace('/[ \t]{2,}/u', ' ', $limpio) ?? $limpio;

        return trim(preg_replace('/^[ \t]+|[ \t]+$/mu', '', $limpio) ?? $limpio);
    }

    private function limpiarHijos(DOMNode $nodo): void
    {
        foreach (iterator_to_array($nodo->childNodes) as $hijo) {
            if ($hijo instanceof DOMText) {
                $hijo->nodeValue = preg_replace('/ {2,}/u', ' ', preg_replace(self::EMOJIS, '', $hijo->nodeValue ?? '') ?? '') ?? '';
                continue;
            }

            if (! $hijo instanceof DOMElement) {
                $nodo->removeChild($hijo);
                continue;
            }

            $etiqueta = strtolower($hijo->tagName);

            if (in_array($etiqueta, self::PROHIBIDAS, true)) {
                $nodo->removeChild($hijo);
                continue;
            }

            $this->limpiarHijos($hijo);

            if (! in_array($etiqueta, self::ETIQUETAS, true)) {
                while ($hijo->firstChild !== null) {
                    $nodo->insertBefore($hijo->firstChild, $hijo);
                }
                $nodo->removeChild($hijo);
                continue;
            }

            $this->limpiarAtributos($hijo, $etiqueta);
        }
    }

    private function limpiarAtributos(DOMElement $elemento, string $etiqueta): void
    {
        $clase = $elemento->getAttribute('class');
        $href = $elemento->getAttribute('href');
        $permitidos = [];

        foreach (self::ATRIBUTOS[$etiqueta] ?? [] as $nombre) {
            $valor = $elemento->getAttribute($nombre);
            if (preg_match('/^[a-z0-9]{1,12}$/i', $valor) === 1) {
                $permitidos[$nombre] = $valor;
            }
        }

        foreach (iterator_to_array($elemento->attributes) as $atributo) {
            $elemento->removeAttribute($atributo->nodeName);
        }

        $clases = array_filter(
            preg_split('/\s+/', $clase) ?: [],
            static fn (string $nombre): bool => preg_match('/^tn-[a-z0-9_-]{1,60}$/', $nombre) === 1,
        );

        if ($clases !== []) {
            $elemento->setAttribute('class', implode(' ', $clases));
        }

        foreach ($permitidos as $nombre => $valor) {
            $elemento->setAttribute($nombre, $valor);
        }

        if ($etiqueta === 'a') {
            if (preg_match('#^https?://#i', $href) === 1) {
                $elemento->setAttribute('href', $href);
                $elemento->setAttribute('target', '_blank');
                $elemento->setAttribute('rel', 'noopener nofollow');
            }
        }
    }
}
