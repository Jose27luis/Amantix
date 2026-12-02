import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS } from '../../data/products';
import { SITIO_URL, SeoService } from '../../core/seo.service';
import { LocalSolutionsComponent } from '../../components/local-solutions/local-solutions.component';

interface Punto {
  readonly x: number;
  readonly y: number;
}

const VELOCIDAD = 900;
const DURACION_MAXIMA = 2.4;
const LINEA = 0.7;
const ARCO = 90;
const ONDA = 70;

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [RouterLink, LocalSolutionsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.css',
})
export class ProductosComponent {
  protected readonly products = PRODUCTS;

  constructor() {
    inject(SeoService).aplicar({
      titulo: 'Productos: facturador SUNAT, sistema para restaurantes y agente multibancario',
      descripcion:
        'Conoce los sistemas de Amantix: Facturador Amantix para comprobantes SUNAT, Restaurant Sumaqta para restaurantes y Agente Amantix para agentes multibancarios.',
      ruta: '/productos',
      datosEstructurados: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: PRODUCTS.map((producto, indice) => ({
          '@type': 'ListItem',
          position: indice + 1,
          url: `${SITIO_URL}/productos/${producto.slug}`,
          name: producto.name,
        })),
      },
    });

    const anfitrion = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const zona = inject(NgZone);
    const destruir = inject(DestroyRef);

    afterNextRender(() => {
      zona.runOutsideAngular(() => conectarVertebras(anfitrion, destruir));
    });
  }
}

function conectarVertebras(anfitrion: HTMLElement, destruir: DestroyRef): void {
  const ventana = anfitrion.ownerDocument.defaultView;
  const lienzo = anfitrion.querySelector<HTMLElement>('.spine-page');
  const svg = anfitrion.querySelector<SVGSVGElement>('.spine-svg');

  if (ventana === null || lienzo === null || svg === null) {
    return;
  }

  const trazos = Array.from(svg.querySelectorAll<SVGPathElement>('path'));
  const vertebras = Array.from(lienzo.querySelectorAll<HTMLElement>('.vb-joint'));
  let acumulados: readonly number[] = vertebras.map(() => 0);
  let encendidas = 0;

  const centro = (elemento: HTMLElement, marco: DOMRect): Punto => {
    const caja = elemento.getBoundingClientRect();
    return { x: caja.left + caja.width / 2 - marco.left, y: caja.top + caja.height / 2 - marco.top };
  };

  const tramo = (desde: Punto, hasta: Punto, indice: number): string => {
    const alto = hasta.y - desde.y;

    if (Math.abs(alto) < 30) {
      const ancho = hasta.x - desde.x;
      return `C ${desde.x + ancho * 0.25} ${desde.y - ARCO} ${hasta.x - ancho * 0.25} ${hasta.y - ARCO} ${hasta.x} ${hasta.y}`;
    }

    const onda = indice % 2 === 0 ? ONDA : -ONDA;
    return `C ${desde.x + onda} ${desde.y + alto * 0.45} ${hasta.x - onda} ${hasta.y - alto * 0.45} ${hasta.x} ${hasta.y}`;
  };

  const largoHasta = (cantidad: number): number => (cantidad === 0 ? 0 : (acumulados[cantidad - 1] ?? 0));

  const medir = (d: string): number => {
    const prueba = ventana.document.createElementNS('http://www.w3.org/2000/svg', 'path');
    prueba.setAttribute('d', d);
    svg.appendChild(prueba);
    const largo = prueba.getTotalLength();
    prueba.remove();
    return largo;
  };

  const construir = (): void => {
    const marco = lienzo.getBoundingClientRect();
    const puntos = vertebras.map((vertebra: HTMLElement) => centro(vertebra, marco));

    if (puntos.length < 2) {
      return;
    }

    const partes = [`M ${puntos[0].x} ${puntos[0].y}`];
    const largos = [0];

    for (let indice = 0; indice < puntos.length - 1; indice++) {
      partes.push(tramo(puntos[indice], puntos[indice + 1], indice));
      largos.push(medir(partes.join(' ')));
    }

    const d = partes.join(' ');
    acumulados = largos;

    trazos.forEach((trazo: SVGPathElement) => trazo.setAttribute('d', d));
    svg.style.setProperty('--duracion', '0s');
    svg.style.setProperty('--largo', `${Math.max(1, largos[largos.length - 1]).toFixed(1)}px`);
    svg.style.setProperty('--dibujado', `${largoHasta(encendidas).toFixed(1)}px`);
  };

  const encender = (vertebra: HTMLElement, espera: number, encendida: boolean): void => {
    const marca = `${espera.toFixed(2)}s`;
    const pieza = vertebra.parentElement;

    vertebra.style.setProperty('--d', marca);
    vertebra.classList.toggle('on', encendida);

    if (pieza !== null) {
      pieza.style.setProperty('--d', marca);
      pieza.classList.toggle('on', encendida);
    }
  };

  const avanzar = (): void => {
    const linea = ventana.innerHeight * LINEA;
    const objetivo = vertebras.filter((vertebra: HTMLElement) => vertebra.getBoundingClientRect().top < linea).length;

    if (objetivo === encendidas) {
      return;
    }

    const desde = largoHasta(encendidas);
    const hasta = largoHasta(objetivo);
    const duracion = Math.min(DURACION_MAXIMA, Math.abs(hasta - desde) / VELOCIDAD);
    const ritmo = duracion > 0 ? Math.abs(hasta - desde) / duracion : VELOCIDAD;

    svg.style.setProperty('--duracion', `${duracion.toFixed(2)}s`);
    svg.style.setProperty('--dibujado', `${hasta.toFixed(1)}px`);

    if (objetivo > encendidas) {
      for (let indice = encendidas; indice < objetivo; indice++) {
        encender(vertebras[indice], (largoHasta(indice + 1) - desde) / ritmo, true);
      }
    } else {
      for (let indice = objetivo; indice < encendidas; indice++) {
        encender(vertebras[indice], (desde - largoHasta(indice + 1)) / ritmo, false);
      }
    }

    encendidas = objetivo;
  };

  let reconstruir = false;
  let pendiente = false;
  const pedir = (): void => {
    if (pendiente) {
      return;
    }
    pendiente = true;
    ventana.requestAnimationFrame(() => {
      pendiente = false;
      if (reconstruir) {
        reconstruir = false;
        construir();
      }
      avanzar();
    });
  };

  const redimensionado = new ventana.ResizeObserver(() => {
    reconstruir = true;
    pedir();
  });

  construir();
  avanzar();
  redimensionado.observe(lienzo);
  ventana.addEventListener('scroll', pedir, { passive: true });

  destruir.onDestroy(() => {
    redimensionado.disconnect();
    ventana.removeEventListener('scroll', pedir);
  });
}
