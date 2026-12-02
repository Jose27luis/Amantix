import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ServicioAliado, SiteContentService } from '../../core/site-content.service';

@Component({
  selector: 'app-partner-services',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './partner-services.component.html',
  styleUrl: './partner-services.component.css',
})
export class PartnerServicesComponent {
  protected readonly servicios = toSignal(
    inject(SiteContentService)
      .serviciosTorres()
      .pipe(catchError(() => of<readonly ServicioAliado[]>([]))),
    { initialValue: [] as readonly ServicioAliado[] },
  );
}
