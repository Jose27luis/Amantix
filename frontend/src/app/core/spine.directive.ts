import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';

@Directive({
  selector: '[appSpine]',
  standalone: true,
})
export class SpineDirective {
  constructor() {
    const columna = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const zona = inject(NgZone);
    const destruir = inject(DestroyRef);

    afterNextRender(() => {
      zona.runOutsideAngular(() => {
        const ventana = columna.ownerDocument.defaultView;

        if (ventana === null) {
          return;
        }

        let pendiente = false;
        const pedir = (): void => {
          if (pendiente) {
            return;
          }
          pendiente = true;
          ventana.requestAnimationFrame(() => {
            pendiente = false;
            actualizar(columna, ventana);
          });
        };

        ventana.addEventListener('scroll', pedir, { passive: true });
        ventana.addEventListener('resize', pedir, { passive: true });
        actualizar(columna, ventana);

        destruir.onDestroy(() => {
          ventana.removeEventListener('scroll', pedir);
          ventana.removeEventListener('resize', pedir);
        });
      });
    });
  }
}

function actualizar(columna: HTMLElement, ventana: Window): void {
  const linea = ventana.innerHeight * 0.55;
  const caja = columna.getBoundingClientRect();
  const avance = Math.min(1, Math.max(0, (linea - caja.top) / Math.max(1, caja.height)));

  columna.style.setProperty('--vb-avance', avance.toFixed(4));

  columna.querySelectorAll<HTMLElement>('.vb-node').forEach((nodo: HTMLElement) => {
    const encendido = nodo.getBoundingClientRect().top < linea;
    nodo.classList.toggle('vb-on', encendido);
    nodo.parentElement?.classList.toggle('vb-lit', encendido);
  });
}
