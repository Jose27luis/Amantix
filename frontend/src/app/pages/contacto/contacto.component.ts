import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, map, merge, startWith } from 'rxjs';
import { LeadService, UNDECIDED_PRODUCT } from '../../services/lead.service';
import { ApiValidationError, Lead } from '../../models/lead.model';
import { PRODUCTS } from '../../data/products';
import { SeoService } from '../../core/seo.service';
import { CORREO, WHATSAPP_URL, WHATSAPP_VISIBLE } from '../../core/contact';

interface ProductOption {
  readonly value: string;
  readonly label: string;
}

interface AvanceFormulario {
  readonly name: boolean;
  readonly extra: boolean;
  readonly company: boolean;
  readonly phone: boolean;
  readonly email: boolean;
  readonly productInterest: boolean;
  readonly message: boolean;
  readonly listo: boolean;
}

function lleno(control: AbstractControl<string>): boolean {
  return control.value.trim() !== '';
}

function completo(control: AbstractControl<string>): boolean {
  return control.valid && lleno(control);
}

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contacto.component.html',
  styleUrl: './contacto.component.css',
})
export class ContactoComponent {
  private readonly fb = inject(FormBuilder);
  private readonly leadService = inject(LeadService);
  private readonly router = inject(Router);

  constructor() {
    inject(SeoService).aplicar({
      titulo: 'Contacto y demo gratuita',
      descripcion:
        'Solicita una demo de Facturador Amantix, Restaurant Sumaqta o Agente Amantix. Te respondemos el mismo día por WhatsApp o correo.',
      ruta: '/contacto',
    });

    const anfitrion = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const zona = inject(NgZone);
    const destruir = inject(DestroyRef);

    afterNextRender(() => {
      zona.runOutsideAngular(() => this.animarAlDesplazar(anfitrion, destruir));
    });
  }

  private animarAlDesplazar(anfitrion: HTMLElement, destruir: DestroyRef): void {
    const ventana = anfitrion.ownerDocument.defaultView;
    const columna = anfitrion.querySelector<HTMLElement>('.intro-spine');
    const relleno = anfitrion.querySelector<HTMLElement>('.intro-fill');
    const vertebras = Array.from(anfitrion.querySelectorAll<HTMLElement>('.intro-vert'));
    const formulario = anfitrion.querySelector<HTMLElement>('.contact-form');

    if (ventana === null || columna === null || relleno === null || formulario === null) {
      return;
    }

    let ultimoY = ventana.scrollY;
    let bajando = true;
    const pausa = 0.14;

    const actualizarRelleno = (cambios: number): void => {
      const encendidas = vertebras.filter((vertebra: HTMLElement) => vertebra.classList.contains('on'));
      const caja = columna.getBoundingClientRect();
      relleno.style.setProperty('--duracion', `${0.35 + cambios * pausa}s`);

      if (encendidas.length === 0) {
        relleno.style.clipPath = bajando ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)';
        return;
      }

      const centro = (vertebra: HTMLElement): number => {
        const nodo = vertebra.querySelector<HTMLElement>('.intro-node');
        const marco = (nodo ?? vertebra).getBoundingClientRect();
        return marco.top + marco.height / 2 - caja.top;
      };

      const arriba = Math.max(0, centro(encendidas[0]));
      const abajo = Math.max(0, caja.height - centro(encendidas[encendidas.length - 1]));
      relleno.style.clipPath = `inset(${arriba.toFixed(1)}px 0 ${abajo.toFixed(1)}px 0)`;
    };

    const observador = new ventana.IntersectionObserver(
      (entradas: IntersectionObserverEntry[]) => {
        const y = ventana.scrollY;
        bajando = y >= ultimoY;
        ultimoY = y;

        const cambiadas = entradas
          .filter((entrada: IntersectionObserverEntry) => entrada.target.classList.contains('on') !== entrada.isIntersecting)
          .sort((a: IntersectionObserverEntry, b: IntersectionObserverEntry) =>
            bajando ? a.boundingClientRect.top - b.boundingClientRect.top : b.boundingClientRect.top - a.boundingClientRect.top,
          );

        cambiadas.forEach((entrada: IntersectionObserverEntry, orden: number) => {
          const elemento = entrada.target as HTMLElement;
          elemento.style.setProperty('--d', `${(orden * pausa).toFixed(2)}s`);
          elemento.classList.toggle('on', entrada.isIntersecting);
        });

        if (cambiadas.length > 0) {
          actualizarRelleno(cambiadas.length);
        }
      },
      { threshold: 0.35, rootMargin: '-68px 0px 0px 0px' },
    );

    const observadorFormulario = new ventana.IntersectionObserver(
      (entradas: IntersectionObserverEntry[]) => {
        entradas.forEach((entrada: IntersectionObserverEntry) => formulario.classList.toggle('on', entrada.isIntersecting));
      },
      { threshold: 0, rootMargin: '-68px 0px -12% 0px' },
    );

    vertebras.forEach((vertebra: HTMLElement) => observador.observe(vertebra));
    observadorFormulario.observe(formulario);

    destruir.onDestroy(() => {
      observador.disconnect();
      observadorFormulario.disconnect();
    });
  }

  protected readonly productOptions: readonly ProductOption[] = [
    ...PRODUCTS.map((product): ProductOption => ({ value: product.slug, label: product.name })),
    { value: UNDECIDED_PRODUCT, label: 'Varios / aún no estoy seguro' },
  ];

  protected readonly enviando = signal(false);
  protected readonly errorEnvio = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    company: ['', [Validators.maxLength(160)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(160)]],
    phone: ['', [Validators.pattern(/^[0-9+\s()-]{6,30}$/)]],
    productInterest: ['', [Validators.required]],
    message: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(3000)]],
    website: [''],
  });

  protected readonly avance = toSignal(
    merge(this.form.valueChanges, this.form.statusChanges).pipe(
      startWith(null),
      map((): AvanceFormulario => {
        const { name, company, phone, email, productInterest, message } = this.form.controls;

        return {
          name: completo(name),
          extra: (lleno(company) || lleno(phone)) && company.valid && phone.valid,
          company: completo(company),
          phone: completo(phone),
          email: completo(email),
          productInterest: completo(productInterest),
          message: completo(message),
          listo: this.form.valid,
        };
      }),
    ),
    { requireSync: true },
  );

  protected readonly completados = computed((): number => {
    const actual = this.avance();
    return [actual.name, actual.extra, actual.email, actual.productInterest, actual.message].filter(Boolean).length;
  });

  protected readonly totalPasos = 5;

  protected readonly whatsapp = WHATSAPP_URL;
  protected readonly whatsappVisible = WHATSAPP_VISIBLE;
  protected readonly correo = CORREO;

  protected readonly garantias: readonly string[] = [
    'Solo pedimos los datos necesarios',
    'Envío cifrado HTTPS',
    'Respuesta el mismo día',
  ];

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.enviando()) {
      return;
    }

    const lead: Lead = this.form.getRawValue();
    this.enviando.set(true);
    this.errorEnvio.set(null);

    this.leadService
      .register(lead)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/gracias']),
        error: (error: HttpErrorResponse) => this.errorEnvio.set(this.mensajeDeError(error)),
      });
  }

  protected isInvalid(control: 'name' | 'email' | 'phone' | 'productInterest' | 'message'): boolean {
    const field = this.form.controls[control];
    return field.invalid && field.touched;
  }

  private mensajeDeError(error: HttpErrorResponse): string {
    if (error.status === 429) {
      return 'Recibimos varias solicitudes seguidas. Espera un minuto o escríbenos por WhatsApp.';
    }

    if (error.status === 422) {
      const cuerpo = error.error as ApiValidationError;
      const primero = cuerpo.errors ? Object.values(cuerpo.errors)[0]?.[0] : undefined;
      return primero ?? cuerpo.message;
    }

    return 'No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.';
  }
}
