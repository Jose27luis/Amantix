import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WHATSAPP_URL } from '../../core/contact';

@Component({
  selector: 'app-whatsapp-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './whatsapp-button.component.html',
  styleUrl: './whatsapp-button.component.css',
})
export class WhatsappButtonComponent {
  protected readonly href = WHATSAPP_URL;
}
