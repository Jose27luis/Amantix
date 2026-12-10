import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductScreenshot } from '../../models/product.model';

@Component({
  selector: 'app-product-panel',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-panel.component.html',
  styleUrl: './product-panel.component.css',
})
export class ProductPanelComponent {
  readonly vistas = input.required<readonly ProductScreenshot[]>();
  readonly nombre = input.required<string>();
  readonly host = input.required<string>();

  protected readonly indice = signal(0);
  protected readonly actual = computed(() => this.vistas()[this.indice()] ?? this.vistas()[0]);

  protected elegir(indice: number): void {
    this.indice.set(indice);
  }
}
