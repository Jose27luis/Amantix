import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { SiteGalleryComponent } from '../../components/site-gallery/site-gallery.component';
import { PRODUCTS } from '../../data/products';
import { WHATSAPP_URL } from '../../core/contact';

interface Value {
  readonly title: string;
  readonly description: string;
}

interface Fact {
  readonly label: string;
  readonly value: string;
}

interface Seccion {
  readonly id: string;
  readonly nombre: string;
}

interface Paso {
  readonly numero: string;
  readonly titulo: string;
  readonly descripcion: string;
}

@Component({
  selector: 'app-nosotros',
  standalone: true,
  imports: [RouterLink, SiteGalleryComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nosotros.component.html',
  styleUrl: './nosotros.component.css',
})
export class NosotrosComponent {
  constructor() {
    inject(SeoService).aplicar({
      titulo: 'Nosotros: casa de software de Puerto Maldonado',
      descripcion:
        'Amantix nació en Puerto Maldonado para crear sistemas que cuadren, cumplan con SUNAT y no fallen cuando hay dinero de por medio.',
      ruta: '/nosotros',
    });

    const zona = inject(NgZone);
    const destruir = inject(DestroyRef);

    afterNextRender(() => {
      zona.runOutsideAngular(() => {
        const ventana = this.documento.defaultView;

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
            this.actualizarColumna(ventana);
          });
        };

        ventana.addEventListener('scroll', pedir, { passive: true });
        ventana.addEventListener('resize', pedir, { passive: true });
        this.actualizarColumna(ventana);

        destruir.onDestroy(() => {
          ventana.removeEventListener('scroll', pedir);
          ventana.removeEventListener('resize', pedir);
        });
      });
    });
  }

  private readonly documento = inject(DOCUMENT);

  private readonly columna = viewChild.required<ElementRef<HTMLElement>>('columna');

  private actualizarColumna(ventana: Window): void {
    const columna = this.columna().nativeElement;
    const linea = ventana.innerHeight * 0.55;
    const caja = columna.getBoundingClientRect();
    const avance = Math.min(1, Math.max(0, (linea - caja.top) / Math.max(1, caja.height)));

    columna.style.setProperty('--avance', avance.toFixed(4));

    columna.querySelectorAll<HTMLElement>('.node').forEach((nodo: HTMLElement) => {
      nodo.classList.toggle('node-on', nodo.getBoundingClientRect().top < linea);
    });

    let actual = '';
    this.secciones.forEach((seccion: Seccion) => {
      const elemento = this.documento.getElementById(seccion.id);
      if (elemento !== null && elemento.getBoundingClientRect().top < ventana.innerHeight * 0.4) {
        actual = seccion.id;
      }
    });

    this.documento.querySelectorAll<HTMLElement>('.toc-link').forEach((enlace: HTMLElement) => {
      enlace.classList.toggle('toc-on', enlace.dataset['seccion'] === actual);
    });
  }

  protected irA(evento: MouseEvent, id: string): void {
    const destino = this.documento.getElementById(id);
    const ventana = this.documento.defaultView;

    if (destino === null || ventana === null) {
      return;
    }

    evento.preventDefault();
    const sinMovimiento = ventana.matchMedia('(prefers-reduced-motion: reduce)').matches;
    destino.scrollIntoView({ behavior: sinMovimiento ? 'auto' : 'smooth', block: 'start' });
    ventana.history.replaceState(ventana.history.state, '', `/nosotros#${id}`);
  }

  protected readonly products = PRODUCTS;

  protected readonly whatsapp = WHATSAPP_URL;

  protected readonly secciones: readonly Seccion[] = [
    { id: 'quienes-somos', nombre: 'Quiénes somos' },
    { id: 'que-hacemos', nombre: 'Qué hacemos' },
    { id: 'como-trabajamos', nombre: 'Cómo trabajamos' },
    { id: 'valores', nombre: 'Valores' },
    { id: 'contacto', nombre: 'Contacto' },
  ];

  protected readonly pasos: readonly Paso[] = [
    {
      numero: '01',
      titulo: 'Demo',
      descripcion: 'Te mostramos el sistema con datos de ejemplo y resolvemos tus dudas, sin compromiso.',
    },
    {
      numero: '02',
      titulo: 'Configuración',
      descripcion: 'Dejamos lista tu empresa: RUC, series, productos y usuarios. Si vienes de otro sistema, migramos tus datos.',
    },
    {
      numero: '03',
      titulo: 'Capacitación',
      descripcion: 'Enseñamos a tu equipo a usarlo en su día a día, hasta que lo maneje solo.',
    },
    {
      numero: '04',
      titulo: 'Soporte',
      descripcion: 'Te atendemos por WhatsApp y tickets cuando lo necesites, en tu idioma.',
    },
  ];

  protected readonly values: readonly Value[] = [
    { title: 'Precisión', description: 'Si maneja dinero o impuestos, tiene que cuadrar siempre.' },
    { title: 'Seguridad', description: 'Aislamiento por empresa, cifrado y trazabilidad por defecto.' },
    { title: 'Cercanía', description: 'Soporte real, en tu idioma, cuando lo necesitas.' },
  ];

  protected readonly facts: readonly Fact[] = [
    { label: 'Fundación', value: '2026' },
    { label: 'Sistemas', value: String(PRODUCTS.length).padStart(2, '0') },
    { label: 'Sede', value: 'Pto. Maldonado' },
    { label: 'Respaldo', value: 'Válido ante SUNAT' },
  ];
}
