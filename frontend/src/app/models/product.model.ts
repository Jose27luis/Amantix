export interface ProductFeature {
  readonly title: string;
  readonly description: string;
}

export interface ProductScreenshot {
  readonly title: string;
  readonly description: string;
  readonly image: string;
  readonly width: number;
  readonly height: number;
  readonly group?: string;
}

export interface ProductHeroNote {
  readonly title: string;
  readonly description: string;
  readonly x: number;
  readonly y: number;
}

export interface PreguntaFrecuente {
  readonly pregunta: string;
  readonly respuesta: string;
}

export interface Product {
  readonly slug: string;
  readonly code: string;
  readonly systemRef: 'pro8' | 'mozo4' | 'agente';
  readonly name: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly image: string;
  readonly heroImage: string;
  readonly heroWidth: number;
  readonly heroHeight: number;
  readonly heroNotes?: readonly ProductHeroNote[];
  readonly features: readonly ProductFeature[];
  readonly panel?: readonly ProductScreenshot[];
  readonly screenshots: readonly ProductScreenshot[];
  readonly faqs: readonly PreguntaFrecuente[];
  readonly productionUrl: string;
}
