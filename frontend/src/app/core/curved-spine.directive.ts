import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';

interface Punto {
  readonly x: number;
  readonly y: number;
}

const SVG = 'http://www.w3.org/2000/svg';
const VELOCIDAD = 900;
const DURACION_MAXIMA = 2.4;
const LINEA = 0.7;
const ARCO = 64;
const ONDA = 70;

let contador = 0;

@Directive({
  selector: '[appCurvedSpine]',
  standalone: true,
  host: { class: 'vb-curva' },
})
export class CurvedSpineDirective {
  constructor() {
    const lienzo = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const zona = inject(NgZone);
    const destruir = inject(DestroyRef);

    afterNextRender(() => {
      zona.runOutsideAngular(() => conectar(lienzo, destruir));
    });
  }
}

function crearSvg(documento: Document): { svg: SVGSVGElement; trazos: SVGPathElement[] } {
  contador += 1;
  const id = `vb-curva-mascara-${contador}`;
  const svg = documento.createElementNS(SVG, 'svg');
  const definiciones = documento.createElementNS(SVG, 'defs');
  const mascara = documento.createElementNS(SVG, 'mask');
  const corte = documento.createElementNS(SVG, 'path');
  const pista = documento.createElementNS(SVG, 'path');
  const relleno = documento.createElementNS(SVG, 'path');

  svg.setAttribute('class', 'vb-curva-svg');
  svg.setAttribute('aria-hidden', 'true');
  mascara.setAttribute('id', id);
  mascara.setAttribute('maskUnits', 'userSpaceOnUse');
  mascara.setAttribute('x', '-500');
  mascara.setAttribute('y', '-500');
  mascara.setAttribute('width', '6000');
  mascara.setAttribute('height', '40000');
  corte.setAttribute('class', 'vb-curva-mask');
  pista.setAttribute('class', 'vb-curva-track');
  relleno.setAttribute('class', 'vb-curva-fill');
  relleno.setAttribute('mask', `url(#${id})`);

  mascara.appendChild(corte);
  definiciones.appendChild(mascara);
  svg.append(definiciones, pista, relleno);

  return { svg, trazos: [corte, pista, relleno] };
}

function conectar(lienzo: HTMLElement, destruir: DestroyRef): void {
  const ventana = lienzo.ownerDocument.defaultView;

  if (ventana === null) {
    return;
  }

  const { svg, trazos } = crearSvg(lienzo.ownerDocument);
  lienzo.prepend(svg);

  let vertebras: readonly HTMLElement[] = [];
  let acumulados: readonly number[] = [];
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
    const prueba = ventana.document.createElementNS(SVG, 'path');
    prueba.setAttribute('d', d);
    svg.appendChild(prueba);
    const largo = prueba.getTotalLength();
    prueba.remove();
    return largo;
  };

  const construir = (): void => {
    const actuales = Array.from(lienzo.querySelectorAll<HTMLElement>('.vb-joint'));

    if (actuales.length !== vertebras.length || actuales.some((vertebra: HTMLElement, indice: number) => vertebra !== vertebras[indice])) {
      encendidas = actuales.filter((vertebra: HTMLElement) => vertebra.classList.contains('on')).length;
      vertebras = actuales;
    }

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
    const distancia = Math.abs(hasta - desde);
    const duracion = Math.min(DURACION_MAXIMA, distancia / VELOCIDAD);
    const ritmo = duracion > 0 ? distancia / duracion : VELOCIDAD;

    svg.style.setProperty('--duracion', `${duracion.toFixed(2)}s`);
    svg.style.setProperty('--dibujado', `${hasta.toFixed(1)}px`);

    vertebras.forEach((vertebra: HTMLElement, indice: number) => {
      const encendida = indice < objetivo;

      if (vertebra.classList.contains('on') !== encendida) {
        encender(vertebra, Math.abs(largoHasta(indice + 1) - desde) / ritmo, encendida);
      }
    });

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
    svg.remove();
  });
}
