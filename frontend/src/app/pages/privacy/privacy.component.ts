import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { CORREO, WHATSAPP_URL, WHATSAPP_VISIBLE } from '../../core/contact';

interface Apartado {
  readonly id: string;
  readonly nombre: string;
}

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './privacy.component.html',
  styleUrl: './privacy.component.css',
})
export class PrivacyComponent {
  private readonly documento = inject(DOCUMENT);

  protected readonly correo = CORREO;
  protected readonly whatsapp = WHATSAPP_URL;
  protected readonly whatsappVisible = WHATSAPP_VISIBLE;
  protected readonly actualizada = '2 de diciembre de 2026';

  protected readonly apartados: readonly Apartado[] = [
    { id: 'responsable', nombre: 'Quién es responsable' },
    { id: 'datos', nombre: 'Qué datos recogemos' },
    { id: 'finalidad', nombre: 'Para qué los usamos' },
    { id: 'compartir', nombre: 'Con quién los compartimos' },
    { id: 'plazo', nombre: 'Cuánto tiempo los guardamos' },
    { id: 'seguridad', nombre: 'Cómo los protegemos' },
    { id: 'cookies', nombre: 'Cookies' },
    { id: 'derechos', nombre: 'Tus derechos' },
    { id: 'cambios', nombre: 'Cambios a esta política' },
  ];

  constructor() {
    inject(SeoService).aplicar({
      titulo: 'Política de privacidad',
      descripcion:
        'Cómo AMANTIX TECHNOLOGY S.A.C. trata tus datos personales: qué recogemos, para qué, cuánto tiempo los guardamos y cómo ejercer tus derechos según la Ley N.° 29733.',
      ruta: '/privacidad',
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
    ventana.history.replaceState(ventana.history.state, '', `/privacidad#${id}`);
  }
}
