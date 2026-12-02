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

const DURACION = 2.2;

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
  const lienzo = anfitrion.querySelector<HTMLElement>('.list-inner');
  const svg = anfitrion.querySelector<SVGSVGElement>('.spine-svg');

  if (ventana === null || lienzo === null || svg === null) {
    return;
  }

  const trazos = Array.from(svg.querySelectorAll<SVGPathElement>('path'));
  const vertebras = Array.from(lienzo.querySelectorAll<HTMLElement>('.joint'));
  let fracciones: readonly number[] = vertebras.map(() => 0);
  let conectado = false;

  svg.style.setProperty('--duracion', `${DURACION}s`);

  const centro = (elemento: HTMLElement, marco: DOMRect): Punto => {
    const caja = elemento.getBoundingClientRect();
    return { x: caja.left + caja.width / 2 - marco.left, y: caja.top + caja.height / 2 - marco.top };
  };

  const tramo = (desde: Punto, hasta: Punto, indice: number, vertical: boolean): string => {
    if (vertical) {
      const alto = hasta.y - desde.y;
      return `C ${desde.x - 22} ${desde.y + alto * 0.35} ${hasta.x - 22} ${hasta.y - alto * 0.35} ${hasta.x} ${hasta.y}`;
    }
    if (indice === 0) {
      return `C ${desde.x + 70} ${desde.y} ${hasta.x} ${hasta.y - 90} ${hasta.x} ${hasta.y}`;
    }
    const ancho = hasta.x - desde.x;
    return `C ${desde.x + ancho * 0.25} ${desde.y - 110} ${hasta.x - ancho * 0.25} ${hasta.y - 110} ${hasta.x} ${hasta.y}`;
  };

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

    const vertical = Math.abs(puntos[puntos.length - 1].x - puntos[1].x) < 24;
    const partes = [`M ${puntos[0].x} ${puntos[0].y}`];
    const acumulados = [0];

    for (let indice = 0; indice < puntos.length - 1; indice++) {
      partes.push(tramo(puntos[indice], puntos[indice + 1], indice, vertical));
      acumulados.push(medir(partes.join(' ')));
    }

    const d = partes.join(' ');
    const total = Math.max(1, acumulados[acumulados.length - 1]);

    trazos.forEach((trazo: SVGPathElement) => trazo.setAttribute('d', d));
    svg.style.setProperty('--largo', `${total.toFixed(1)}px`);
    fracciones = acumulados.map((largo: number) => largo / total);
  };

  const aplicar = (encender: boolean): void => {
    conectado = encender;
    lienzo.classList.toggle('conectado', encender);

    vertebras.forEach((vertebra: HTMLElement, indice: number) => {
      const fraccion = fracciones[indice] ?? 0;
      const espera = `${((encender ? fraccion : 1 - fraccion) * DURACION).toFixed(2)}s`;
      const tarjeta = vertebra.closest<HTMLElement>('.credential');

      vertebra.style.setProperty('--d', espera);
      vertebra.classList.toggle('on', encender);

      if (tarjeta !== null) {
        tarjeta.style.setProperty('--d', espera);
        tarjeta.classList.toggle('on', encender);
      }
    });
  };

  let pendiente = false;
  const redimensionado = new ventana.ResizeObserver(() => {
    if (pendiente) {
      return;
    }
    pendiente = true;
    ventana.requestAnimationFrame(() => {
      pendiente = false;
      construir();
    });
  });

  const observador = new ventana.IntersectionObserver(
    (entradas: IntersectionObserverEntry[]) => {
      entradas.forEach((entrada: IntersectionObserverEntry) => {
        if (entrada.isIntersecting !== conectado) {
          aplicar(entrada.isIntersecting);
        }
      });
    },
    { threshold: 0.3 },
  );

  construir();
  redimensionado.observe(lienzo);
  observador.observe(lienzo);

  destruir.onDestroy(() => {
    redimensionado.disconnect();
    observador.disconnect();
  });
}
