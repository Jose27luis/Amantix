import { ChangeDetectionStrategy, Component, Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, catchError, of } from 'rxjs';
import { ImagenSitio, SeccionImagen, SiteContentService } from '../../core/site-content.service';
import { Beneficio, PAGINAS_LOCALES, PaginaLocal } from '../../data/local-pages';
import { PRODUCTS } from '../../data/products';
import { Product, ProductScreenshot } from '../../models/product.model';
import { SITIO_URL, SeoService } from '../../core/seo.service';
import { enlaceWhatsapp } from '../../core/contact';
import { FaqListComponent } from '../../components/faq-list/faq-list.component';
import { RubroIllustrationComponent } from '../../components/rubro-illustration/rubro-illustration.component';
import { DemoSectionComponent } from '../../components/demo-section/demo-section.component';
import { ScreenFrameComponent } from '../../components/screen-frame/screen-frame.component';
import { ProductPanelComponent } from '../../components/product-panel/product-panel.component';

const SECCIONES_BENEFICIO: readonly SeccionImagen[] = ['beneficio-1', 'beneficio-2', 'beneficio-3', 'beneficio-4'];

interface BeneficioConImagenes {
  readonly beneficio: Beneficio;
  readonly numero: number;
  readonly imagenes: readonly ImagenSitio[];
}

@Component({
  selector: 'app-local-landing',
  standalone: true,
  imports: [RouterLink, FaqListComponent, RubroIllustrationComponent, DemoSectionComponent, ScreenFrameComponent, ProductPanelComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './local-landing.component.html',
  styleUrl: './local-landing.component.css',
})
export class LocalLandingComponent {
  private readonly seo = inject(SeoService);

  protected readonly existe: boolean;
  protected readonly pagina: PaginaLocal;
  protected readonly producto: Product;
  protected readonly otras: readonly PaginaLocal[];
  protected readonly whatsapp: string;
  protected readonly fotos: Signal<readonly ImagenSitio[]>;
  protected readonly fotoPortada = computed((): ImagenSitio | null => this.fotos().find((foto: ImagenSitio) => foto.seccion === 'portada') ?? null);
  protected readonly capturasControl = computed((): readonly ImagenSitio[] => this.fotos().filter((foto: ImagenSitio) => foto.seccion === 'control'));
  private readonly beneficios = computed((): readonly BeneficioConImagenes[] =>
    this.pagina.beneficios.map((beneficio: Beneficio, indice: number) => {
      const seccion: SeccionImagen = SECCIONES_BENEFICIO[indice] ?? 'beneficio-4';
      const subidas = this.fotos().filter((foto: ImagenSitio) => foto.seccion === seccion);
      return {
        beneficio,
        numero: indice + 1,
        imagenes: subidas.length > 0 ? subidas : this.capturasDelProducto(beneficio.capturas ?? [], seccion),
      };
    }),
  );
  protected readonly beneficiosConImagen = computed(() => this.beneficios().filter((item: BeneficioConImagenes) => item.imagenes.length > 0));
  protected readonly beneficiosSinImagen = computed(() => this.beneficios().filter((item: BeneficioConImagenes) => item.imagenes.length === 0));

  protected get host(): string {
    return this.producto.productionUrl.replace(/^https?:\/\//, '');
  }

  constructor() {
    const slug = inject(ActivatedRoute).snapshot.paramMap.get('slug');
    const encontrada = PAGINAS_LOCALES.find((item: PaginaLocal) => item.slug === slug);
    const fotos$: Observable<readonly ImagenSitio[]> = encontrada
      ? inject(SiteContentService).imagenes(encontrada.slug).pipe(catchError(() => of([])))
      : of([]);

    this.existe = encontrada !== undefined;
    this.pagina = encontrada ?? PAGINAS_LOCALES[0];
    this.fotos = toSignal(fotos$, { initialValue: [] });
    this.producto = PRODUCTS.find((item: Product) => item.slug === this.pagina.producto) ?? PRODUCTS[0];
    this.otras = PAGINAS_LOCALES.filter((item: PaginaLocal) => item.slug !== this.pagina.slug);
    this.whatsapp = enlaceWhatsapp(`Hola, quiero información sobre ${this.pagina.servicio.toLowerCase()} en ${this.pagina.lugar}.`);

    if (encontrada) {
      this.aplicarSeo(encontrada);
    } else {
      this.seo.aplicar({
        titulo: 'Solución no encontrada',
        descripcion: 'Esta página no existe. Revisa nuestros productos.',
        ruta: `/soluciones/${slug ?? ''}`,
        indexar: false,
      });
    }
  }

  private capturasDelProducto(rutas: readonly string[], seccion: SeccionImagen): readonly ImagenSitio[] {
    return rutas
      .map((ruta: string) => this.producto.screenshots.find((shot: ProductScreenshot) => shot.image === ruta))
      .filter((shot: ProductScreenshot | undefined): shot is ProductScreenshot => shot !== undefined)
      .map((shot: ProductScreenshot, orden: number) => ({
        id: 0,
        ubicacion: this.pagina.slug,
        seccion,
        titulo: shot.title,
        url: shot.image,
        ancho: shot.width,
        alto: shot.height,
        orden,
        visible: true,
      }));
  }

  private aplicarSeo(pagina: PaginaLocal): void {
    const url = `${SITIO_URL}/soluciones/${pagina.slug}`;
    const zona =
      pagina.lugar === 'Puerto Maldonado'
        ? { '@type': 'City', name: 'Puerto Maldonado', containedInPlace: { '@type': 'AdministrativeArea', name: 'Madre de Dios' } }
        : { '@type': 'AdministrativeArea', name: 'Madre de Dios', containedInPlace: { '@type': 'Country', name: 'Perú' } };

    this.seo.aplicar({
      titulo: pagina.tituloSeo,
      descripcion: pagina.descripcionSeo,
      ruta: `/soluciones/${pagina.slug}`,
      imagen: pagina.imagen,
      datosEstructurados: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            '@id': `${url}#servicio`,
            name: pagina.titulo,
            serviceType: pagina.servicio,
            description: pagina.descripcionSeo,
            url,
            areaServed: zona,
            provider: { '@id': `${SITIO_URL}/#organizacion` },
            offers: { '@type': 'Offer', priceCurrency: 'PEN', price: '80', url: `${SITIO_URL}/planes` },
          },
          {
            '@type': 'FAQPage',
            mainEntity: pagina.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.pregunta,
              acceptedAnswer: { '@type': 'Answer', text: faq.respuesta },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITIO_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Soluciones', item: `${SITIO_URL}/productos` },
              { '@type': 'ListItem', position: 3, name: pagina.titulo, item: url },
            ],
          },
        ],
      },
    });
  }
}
