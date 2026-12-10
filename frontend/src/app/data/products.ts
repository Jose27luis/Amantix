import { Product } from '../models/product.model';

export const PRODUCTS: readonly Product[] = [
  {
    slug: 'facturador-amantix',
    code: '01 · FACTURADOR',
    systemRef: 'pro8',
    name: 'Facturador Amantix',
    shortDescription:
      'Comprobantes electrónicos, GRE y SIRE conectados a SUNAT, con inventario y POS. Multi-tenant por RUC.',
    description:
      'Sistema de facturación electrónica integral para Perú, conectado a SUNAT. Cada empresa opera con su propio RUC y base de datos aislada.',
    image: '/productos/prod-facturador.webp',
    heroImage: '/productos/facturador/facturador-hero.webp',
    heroWidth: 1345,
    heroHeight: 868,
    heroNotes: [
      { title: 'Ventas del mes', description: 'Lo que vendiste en el periodo y cuánto creció frente al anterior.', x: 30.5, y: 3.4 },
      { title: 'Número de ventas', description: 'Cuántas ventas hiciste, comparado con el periodo anterior.', x: 63.9, y: 3.4 },
      { title: 'Ticket promedio', description: 'Cuánto deja en promedio cada venta.', x: 97, y: 3.4 },
      { title: 'Ventas por día', description: 'La curva diaria del mes, con el periodo anterior en línea punteada para comparar.', x: 11.6, y: 18.2 },
      { title: 'Ventas por canal', description: 'Cuánto entra por cada canal. Con un clic filtras todo el panel por ese canal.', x: 80.6, y: 18.2 },
      { title: 'Horas pico', description: 'Qué días y a qué horas vendes más, para organizar turnos y personal.', x: 9.4, y: 61.2 },
      { title: 'Métodos de pago', description: 'Cómo te pagan tus clientes: efectivo, tarjeta, transferencia o billeteras digitales.', x: 80.2, y: 61.2 },
    ],
    features: [
      {
        title: 'Comprobantes y guías',
        description: 'Factura, boleta, notas de crédito y débito, y guías de remisión electrónica (GRE).',
      },
      {
        title: 'SIRE',
        description: 'Extracción del registro de compras y ventas electrónico directamente desde SUNAT.',
      },
      {
        title: 'Inventario y POS',
        description: 'Almacenes, listas de precios, punto de venta, reportes y panel del contador.',
      },
    ],
    panel: [
      {
        title: 'Resumen del mes',
        description:
          'Comprobantes emitidos, notas de venta, ventas totales y utilidad del mes, con lo cobrado y lo que falta cobrar.',
        image: '/productos/facturador/panel-resumen.webp',
        width: 1345,
        height: 598,
      },
      {
        title: 'Qué se vende más',
        description:
          'Ventas por categoría y el ranking de tus productos más vendidos, para saber qué reponer y qué impulsar.',
        image: '/productos/facturador/panel-productos.webp',
        width: 1345,
        height: 423,
      },
      {
        title: 'Últimas ventas',
        description:
          'Cada boleta, factura y nota de venta con su hora, canal, vendedor, estado y monto. Un clic y ves sus productos o su PDF.',
        image: '/productos/facturador/panel-ventas.webp',
        width: 1345,
        height: 510,
      },
    ],
    screenshots: [
      {
        group: 'Ventas',
        title: 'Comprobantes conectados a SUNAT',
        description:
          'Tus facturas, boletas y notas en una sola lista, con el estado de cada una ante SUNAT. Descarga el XML, el PDF y la constancia (CDR) con un clic.',
        image: '/productos/facturador/facturador-comprobantes.webp',
        width: 1440,
        height: 590,
      },
      {
        group: 'Ventas',
        title: 'Emite una factura en segundos',
        description:
          'Elige el tipo de comprobante y la serie, busca al cliente por nombre, DNI o RUC y agrega los productos. El sistema calcula el IGV y los totales.',
        image: '/productos/facturador/facturador-emitir.webp',
        width: 1440,
        height: 740,
      },
      {
        group: 'Ventas',
        title: 'Punto de venta ágil',
        description:
          'Vende por categorías o con lector de código de barras, arma el carrito y cobra en segundos. Pensado para el mostrador.',
        image: '/productos/facturador/facturador-pos.webp',
        width: 1440,
        height: 900,
      },
      {
        group: 'Ventas',
        title: 'Notas de venta',
        description:
          'Registra ventas internas por canal (salón, para llevar, POS) con su estado de pago, y conviértelas luego en boleta o factura.',
        image: '/productos/facturador/facturador-notas.webp',
        width: 1440,
        height: 678,
      },
      {
        group: 'Ventas',
        title: 'Cotizaciones',
        description:
          'Arma la cotización con tus productos, condición de pago y tiempo de validez, envíala en PDF y conviértela en venta cuando el cliente acepte.',
        image: '/productos/facturador/facturador-cotizacion.webp',
        width: 1440,
        height: 620,
      },
      {
        group: 'Inventario',
        title: 'Productos e inventario',
        description:
          'Tu catálogo con código interno, código de barras, stock por almacén y precio de venta. Importa y exporta tus productos desde Excel.',
        image: '/productos/facturador/facturador-productos.webp',
        width: 1440,
        height: 900,
      },
      {
        group: 'Compras',
        title: 'Compras y proveedores',
        description:
          'Registra las facturas de tus proveedores, controla lo que falta pagar y genera la guía desde la misma compra.',
        image: '/productos/facturador/facturador-compras.webp',
        width: 1440,
        height: 560,
      },
      {
        group: 'Compras',
        title: 'Tu cartera de clientes',
        description:
          'Clientes con DNI o RUC, siempre a mano al momento de vender. Impórtalos desde Excel o créalos mientras emites.',
        image: '/productos/facturador/facturador-clientes.webp',
        width: 1440,
        height: 900,
      },
      {
        group: 'SUNAT',
        title: 'Guías de remisión electrónicas',
        description:
          'Arma la guía con el motivo y la fecha de traslado, el punto de partida y de llegada, el conductor y el vehículo, lista para enviar a SUNAT.',
        image: '/productos/facturador/facturador-guia.webp',
        width: 1440,
        height: 900,
      },
      {
        group: 'SUNAT',
        title: 'SIRE de ventas',
        description:
          'Pide a SUNAT la propuesta del periodo, compárala con los comprobantes que emitiste y acéptala desde el sistema.',
        image: '/productos/facturador/facturador-sire.webp',
        width: 1440,
        height: 570,
      },
      {
        group: 'Finanzas',
        title: 'Caja chica',
        description:
          'Abre y cierra caja por vendedor con su saldo inicial, y saca el reporte de efectivo, de productos y de ingresos de cada turno.',
        image: '/productos/facturador/facturador-caja.webp',
        width: 1440,
        height: 560,
      },
      {
        group: 'Finanzas',
        title: 'Reportes para decidir',
        description:
          'Reportes de ventas, compras, clientes, productos, cotizaciones, comisiones y guías, listos para revisar o descargar.',
        image: '/productos/facturador/facturador-reportes.webp',
        width: 1440,
        height: 900,
      },
      {
        group: 'Configuración',
        title: 'Un sistema para cada giro',
        description:
          'Activa los módulos que tu negocio necesita: hotel, farmacia, restaurante, suscripciones, trámite documentario o la app móvil.',
        image: '/productos/facturador/facturador-giros.webp',
        width: 1440,
        height: 820,
      },
      {
        group: 'Configuración',
        title: 'Configúralo a tu medida',
        description:
          'Bancos y cuentas, monedas, plantillas de PDF y ticket, detracciones, numeración, campos personalizados y atajos rápidos.',
        image: '/productos/facturador/facturador-configuracion.webp',
        width: 1440,
        height: 820,
      },
    ],
    faqs: [
      {
        pregunta: '¿Los comprobantes de Facturador Amantix son válidos ante SUNAT?',
        respuesta:
          'Sí. Las facturas, boletas, notas de crédito y débito y las guías de remisión se envían a SUNAT y puedes ver el estado de cada comprobante desde el sistema.',
      },
      {
        pregunta: '¿Qué necesito para empezar a facturar?',
        respuesta:
          'Tu RUC activo y tu Clave SOL. Con eso configuramos tu empresa, tus series y tu certificado digital, y te capacitamos para emitir tu primer comprobante.',
      },
      {
        pregunta: '¿Puedo usarlo desde el celular?',
        respuesta:
          'Sí. Facturador Amantix funciona desde el navegador de la computadora, la tablet o el celular, sin instalar programas.',
      },
      {
        pregunta: '¿Incluye inventario y punto de venta?',
        respuesta:
          'Sí. Incluye almacenes, listas de precios, punto de venta, reportes, SIRE para el registro de compras y ventas, y un panel para tu contador.',
      },
      {
        pregunta: '¿Cuánto cuesta?',
        respuesta:
          'Los planes empiezan en S/ 80 al mes e incluyen soporte por WhatsApp. En la página de planes ves qué trae cada uno.',
      },
    ],
    productionUrl: 'https://factix.cloud',
  },
  {
    slug: 'restaurant-sumaqta',
    code: '02 · SUMAQTA',
    systemRef: 'mozo4',
    name: 'Restaurant Sumaqta',
    shortDescription:
      'Punto de venta gastronómico: comandas desde el móvil, impresión en cocina y caja, mesas y carta.',
    description:
      'Sistema de gestión para restaurantes. El mozo toma la comanda desde el celular y la cocina o caja la imprime al instante.',
    image: '/productos/prod-restaurante.webp',
    heroImage: '/productos/restaurante/sumaqta-hero.png',
    heroWidth: 1500,
    heroHeight: 675,
    features: [
      {
        title: 'Comandas móviles',
        description: 'El mozo registra el pedido desde su celular; la PC con la app imprime en cocina vía QZ Tray.',
      },
      {
        title: 'Mesas y carta',
        description: 'Gestión de salones, mesas, carta, pedidos y cuentas en tiempo real.',
      },
      {
        title: 'Facturación integrada',
        description: 'Emite el comprobante electrónico al cerrar la cuenta, conectado a SUNAT.',
      },
    ],
    screenshots: [
      {
        title: 'Punto de venta por carta',
        description:
          'Arma el pedido tocando los platos por categoría, controla el stock disponible y envía la comanda a cocina en segundos.',
        image: '/productos/restaurante/sumaqta-pos.png',
        width: 1351,
        height: 609,
      },
      {
        title: 'División de cuentas por comensal',
        description:
          'Reparte los productos de la mesa entre varias personas, factura a cada una por separado o cobra el restante.',
        image: '/productos/restaurante/sumaqta-division.png',
        width: 725,
        height: 573,
      },
      {
        title: 'Cobro con boleta electrónica',
        description:
          'Elige boleta o factura, registra el pago y emite el comprobante electrónico al instante, conectado a SUNAT.',
        image: '/productos/restaurante/sumaqta-cobro.png',
        width: 718,
        height: 573,
      },
      {
        title: 'Historial de mesas',
        description:
          'Consulta la actividad de cada mesa por rango de fechas: cuáles tuvieron movimiento y cuántas ventas, con acceso a su historial.',
        image: '/productos/restaurante/sumaqta-historial-mesas.png',
        width: 1341,
        height: 596,
      },
      {
        title: 'Para llevar y delivery',
        description:
          'Registra y consulta las ventas para llevar con su comanda, canal y total del día, separadas del salón.',
        image: '/productos/restaurante/sumaqta-delivery.png',
        width: 1321,
        height: 294,
      },
      {
        title: 'Carta y productos',
        description:
          'Administra la carta con precios, categorías, stock y visibilidad de cada plato en el restaurante.',
        image: '/productos/restaurante/sumaqta-carta.png',
        width: 1087,
        height: 506,
      },
      {
        title: 'Control de insumos',
        description:
          'Lleva el stock de insumos con costo, merma y stock mínimo, con historial de movimientos por insumo.',
        image: '/productos/restaurante/sumaqta-insumos.png',
        width: 1082,
        height: 503,
      },
    ],
    faqs: [
      {
        pregunta: '¿Cómo toman los pedidos los mozos?',
        respuesta:
          'Desde su celular. El mozo elige la mesa, arma el pedido con la carta y la comanda llega a cocina al instante para imprimirse.',
      },
      {
        pregunta: '¿Qué equipos necesito?',
        respuesta:
          'Una computadora en caja con una impresora térmica para comandas y los celulares de tus mozos. No necesitas comprar equipos especiales.',
      },
      {
        pregunta: '¿Puedo emitir boletas y facturas al cobrar?',
        respuesta:
          'Sí. Al cerrar la cuenta eliges boleta o factura y el comprobante electrónico se emite en el momento, conectado a SUNAT.',
      },
      {
        pregunta: '¿Se puede dividir la cuenta entre varias personas?',
        respuesta:
          'Sí. Repartes los productos de la mesa entre los comensales y cobras o facturas a cada uno por separado.',
      },
      {
        pregunta: '¿Controla los insumos de la cocina?',
        respuesta:
          'Sí. Lleva el stock de insumos con su costo, merma y stock mínimo, y el historial de movimientos de cada insumo.',
      },
    ],
    productionUrl: 'https://sumaqta.factix.cloud',
  },
  {
    slug: 'agente-amantix',
    code: '03 · AGENTE',
    systemRef: 'agente',
    name: 'Agente Amantix',
    shortDescription:
      'Plataforma para agentes multibancarios: caja por billeteras, boletas SUNAT, préstamos y cierre diario.',
    description:
      'Plataforma SaaS para operar agentes multibancarios en Perú. Multi-tenant por subdominio, cada empresa con su base de datos aislada.',
    image: '/productos/prod-agente.webp',
    heroImage: '/productos/agente/agente-hero.png',
    heroWidth: 1024,
    heroHeight: 450,
    features: [
      {
        title: 'Caja multibilletera',
        description: 'Ingreso y salida de dinero contra BBVA, BCP, Yape, Plin, Western Union y efectivo.',
      },
      {
        title: 'Préstamos y boletas',
        description: 'Otorga préstamos y emite boletas SUNAT desde la misma operación.',
      },
      {
        title: 'Cierre de caja diario',
        description: 'Cuadre por billetera y cierre diario pensado para no perder un sol.',
      },
    ],
    screenshots: [
      {
        title: 'Atención y nueva operación',
        description:
          'Registra depósitos, giros, retiros, pagos de servicio y préstamos contra cualquier billetera: BCP, BBVA, Interbank, Yape, Plin, Tunki y efectivo, con su comisión.',
        image: '/productos/agente/agente-atencion.png',
        width: 1340,
        height: 584,
      },
      {
        title: 'Historial de operaciones',
        description:
          'Consulta y filtra todas las operaciones por fecha, tipo y billetera, con monto, comisión y estado; exporta a PDF o Excel y reimprime el ticket.',
        image: '/productos/agente/agente-operaciones.png',
        width: 1120,
        height: 555,
      },
      {
        title: 'Billeteras y fuentes de fondos',
        description:
          'Administra bancos, billeteras digitales y efectivo con su saldo, y agrega nuevas fuentes según tu operación.',
        image: '/productos/agente/agente-billeteras.png',
        width: 1146,
        height: 463,
      },
      {
        title: 'Reporte y cierre diario',
        description:
          'Resumen del día por billetera y tipo de operación: ingresos, salidas, comisiones y cargos del banco para cuadrar la caja.',
        image: '/productos/agente/agente-reporte.png',
        width: 1500,
        height: 678,
      },
    ],
    faqs: [
      {
        pregunta: '¿Con qué bancos y billeteras funciona?',
        respuesta:
          'Registras operaciones contra BCP, BBVA, Interbank, Yape, Plin, Tunki, Western Union y efectivo, y puedes agregar las fuentes de fondos que use tu agencia.',
      },
      {
        pregunta: '¿Calcula las comisiones?',
        respuesta:
          'Sí. Cada operación guarda su comisión y el reporte diario suma ingresos, salidas, comisiones y cargos del banco por billetera.',
      },
      {
        pregunta: '¿Cómo cuadro la caja al final del día?',
        respuesta:
          'Con el cierre de caja diario: ves el saldo de cada billetera y el resumen por tipo de operación para cuadrar antes de cerrar.',
      },
      {
        pregunta: '¿Puedo emitir boletas y registrar préstamos?',
        respuesta: 'Sí. Emites boletas electrónicas SUNAT y otorgas préstamos desde la misma operación.',
      },
      {
        pregunta: '¿Mis datos están separados de otras agencias?',
        respuesta:
          'Sí. Cada empresa trabaja en su propio espacio con su base de datos aislada; ninguna agencia ve la información de otra.',
      },
    ],
    productionUrl: 'https://agente.citec.com.pe',
  },
];
