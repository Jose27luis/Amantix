import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PRODUCTS } from '../../data/products';
import { PAGINAS_LOCALES, PaginaLocal } from '../../data/local-pages';
import { Product, ProductScreenshot } from '../../models/product.model';
import { SITIO_URL, SeoService } from '../../core/seo.service';
import { FaqListComponent } from '../../components/faq-list/faq-list.component';
import { SiteGalleryComponent } from '../../components/site-gallery/site-gallery.component';
import { DemoSectionComponent } from '../../components/demo-section/demo-section.component';
import { ProductPanelComponent } from '../../components/product-panel/product-panel.component';

const TODOS = 'Todos';

const CATEGORIAS: Readonly<Record<Product['systemRef'], string>> = {
  pro8: 'BusinessApplication',
  mozo4: 'BusinessApplication',
  agente: 'FinanceApplication',
};

@Component({
  selector: 'app-producto-detalle',
  standalone: true,
  imports: [RouterLink, FaqListComponent, SiteGalleryComponent, DemoSectionComponent, ProductPanelComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'tecla($event)' },
  templateUrl: './producto-detalle.component.html',
  styleUrl: './producto-detalle.component.css',
})
export class ProductoDetalleComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  protected readonly product: Product;
  protected readonly soluciones: readonly PaginaLocal[];

  protected readonly notaActiva = signal<number | null>(null);
  protected readonly grupo = signal(TODOS);
  protected readonly grupos = computed(() => [
    TODOS,
    ...new Set(
      this.product.screenshots
        .map((shot: ProductScreenshot) => shot.group)
        .filter((nombre: string | undefined): nombre is string => nombre !== undefined),
    ),
  ]);
  protected readonly visibles = computed(() =>
    this.grupo() === TODOS
      ? this.product.screenshots
      : this.product.screenshots.filter((shot: ProductScreenshot) => shot.group === this.grupo()),
  );
  private readonly indiceAbierto = signal<number | null>(null);
  protected readonly abierta = computed(() => {
    const indice = this.indiceAbierto();
    return indice === null ? null : (this.visibles()[indice] ?? null);
  });

  protected get host(): string {
    return this.product.productionUrl.replace(/^https?:\/\//, '');
  }

  protected filtrar(nombre: string): void {
    this.grupo.set(nombre);
    this.indiceAbierto.set(null);
  }

  protected abrir(indice: number): void {
    this.indiceAbierto.set(indice);
  }

  protected cerrar(): void {
    this.indiceAbierto.set(null);
  }

  protected mover(paso: number): void {
    const indice = this.indiceAbierto();
    const total = this.visibles().length;
    if (indice === null || total === 0) {
      return;
    }
    this.indiceAbierto.set((indice + paso + total) % total);
  }

  protected tecla(evento: KeyboardEvent): void {
    if (this.indiceAbierto() === null) {
      return;
    }
    if (evento.key === 'Escape') {
      this.cerrar();
    } else if (evento.key === 'ArrowRight') {
      this.mover(1);
    } else if (evento.key === 'ArrowLeft') {
      this.mover(-1);
    }
  }

  constructor() {
    const slug = this.route.snapshot.paramMap.get('slug');
    const match = PRODUCTS.find((item) => item.slug === slug);
    if (!match) {
      this.router.navigate(['/productos']);
      this.product = PRODUCTS[0];
      this.soluciones = [];
      return;
    }
    this.product = match;
    this.soluciones = PAGINAS_LOCALES.filter((pagina: PaginaLocal) => pagina.producto === match.slug);
    this.aplicarSeo(match);
  }

  private aplicarSeo(producto: Product): void {
    const url = `${SITIO_URL}/productos/${producto.slug}`;

    this.seo.aplicar({
      titulo: producto.name,
      descripcion: producto.shortDescription,
      ruta: `/productos/${producto.slug}`,
      imagen: producto.image,
      datosEstructurados: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            name: producto.name,
            description: producto.description,
            url,
            image: SITIO_URL + producto.image,
            applicationCategory: CATEGORIAS[producto.systemRef],
            operatingSystem: 'Web',
            inLanguage: 'es-PE',
            offers: {
              '@type': 'AggregateOffer',
              priceCurrency: 'PEN',
              lowPrice: '80',
              highPrice: '120',
              offerCount: 3,
              url: `${SITIO_URL}/planes`,
            },
            publisher: { '@id': `${SITIO_URL}/#organizacion` },
          },
          {
            '@type': 'FAQPage',
            mainEntity: producto.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.pregunta,
              acceptedAnswer: { '@type': 'Answer', text: faq.respuesta },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITIO_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Productos', item: `${SITIO_URL}/productos` },
              { '@type': 'ListItem', position: 3, name: producto.name, item: url },
            ],
          },
        ],
      },
    });
  }
}
