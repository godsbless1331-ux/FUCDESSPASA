import {
  AdCampaign,
  AdPlan,
  AnalyticsState,
  CmsSnapshot,
  FontPreset,
  GalleryItem,
  NewsPost,
  SiteConfig,
  VideoItem,
} from '../types';

export const FONT_PRESETS: Record<
  FontPreset,
  {
    id: FontPreset;
    label: string;
    description: string;
    displayFont: string;
    bodyFont: string;
  }
> = {
  barlow: {
    id: 'barlow',
    label: 'Impacto Social (Barlow + Jakarta)',
    description: 'Titulares condensados fuertes y lectura moderna (Predeterminada).',
    displayFont: "'Barlow Condensed', Impact, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  oswald: {
    id: 'oswald',
    label: 'Movimiento Urbano (Oswald + Public)',
    description: 'Estilo directo de campaña social y prensa comunitaria.',
    displayFont: "'Oswald', Impact, sans-serif",
    bodyFont: "'Public Sans', system-ui, sans-serif",
  },
  bricolage: {
    id: 'bricolage',
    label: 'Comunidad Moderna (Bricolage + DM Sans)',
    description: 'Trazos expresivos y cálidos con excelente legibilidad.',
    displayFont: "'Bricolage Grotesque', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
  },
  playfair: {
    id: 'playfair',
    label: 'Editorial Clásica (Playfair + Source Serif)',
    description: 'Elegancia periodística e institucional para crónicas y notas.',
    displayFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Source Serif 4', Georgia, serif",
  },
  outfit: {
    id: 'outfit',
    label: 'Limpia Contemporánea (Outfit + Manrope)',
    description: 'Geométrica, balanceada y nítida para negocios y patrocinios.',
    displayFont: "'Outfit', system-ui, sans-serif",
    bodyFont: "'Manrope', system-ui, sans-serif",
  },
};

export const DEFAULT_CONFIG: SiteConfig = {
  brandTitle: 'FUCDECPASA',
  brandSubtitle: 'Perelló Contigo',
  bannerSmall: 'Fundación FUCDECPASA · Santo Domingo',
  bannerTitle: 'Perelló Contigo',
  bannerSlogan: 'Obras que se ven, soluciones que se sienten en el barrio',
  heroKicker: 'Fundación FUCDECPASA · Presencia Barrial Permanente',
  heroTitle1: 'La Fundación que',
  heroTitle2: 'camina contigo',
  heroLead:
    'La Fundación FUCDECPASA y Ramón Peña Perelló llevan acción social directa a los callejones y canchas: torneos de béisbol y básquetbol, operativos médicos, apoyo directo a madres solteras y jornadas comunitarias de corazón.',
  heroPunch: 'FUCDECPASA hace. Perelló Contigo cumple en el terreno.',
  portraitUrl: 'https://lh3.googleusercontent.com/d/1fvwaEjtRN6EIO1E_joUarQmNjxwS-Czr',
  phoneDisplay: '829-745-7285',
  whatsappNumber: '18297457285',
  emailContact: 'contacto@fucdecpasa.org',
  coverageZone: 'Santo Domingo · La Puya, La Agustina, Hoyo del Chulín',
  tickerItems: [
    'Fundación FUCDECPASA',
    'Ramón Peña Perelló Contigo',
    'Obra Social Comunitaria Real',
    'Deporte y Juventud Barrial',
    'Jornadas en La Puya · La Agustina · Hoyo del Chulín',
    'Espacios Publicitarios Disponibles para Comercios Aliados',
  ],
  blogInvisibleMode: false,
  showPublicVisitorCounter: true,
  visitorBaseOffset: 14820,
  adminPassword: '20262026',
  fontPreset: 'barlow',
  fontScale: 'normal',
};

export const DEFAULT_ADS: AdCampaign[] = [
  {
    id: 'ad-supermercado',
    sponsorName: 'Mercado Tropical La Puya',
    title: 'Frutas frescas, víveres y canasta básica al mejor precio del sector',
    description:
      'Apoyamos el deporte y las jornadas comunitarias de FUCDECPASA. Ofertas especiales cada viernes y sábado para todas las familias.',
    ctaText: 'Ver ofertas por WhatsApp',
    targetUrl: 'https://wa.me/18297457285?text=Vi%20el%20anuncio%20de%20Mercado%20Tropical%20en%20FUCDECPASA',
    imageUrl: '/src/assets/images/ad_banner_supermercado_1796705380295.jpg',
    placement: 'header_leaderboard',
    active: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    impressions: 1240,
    clicks: 68,
    priority: 1,
  },
  {
    id: 'ad-ferreteria',
    sponsorName: 'Ferretería y Materiales El Progreso',
    title: 'Todo en herramientas, cemento, pintura y remodelación para tu hogar',
    description:
      'Despacho directo en Santo Domingo D.N. Cotiza al instante y aprovecha descuentos comunitarios presentando este anuncio.',
    ctaText: 'Solicitar cotización',
    targetUrl: 'https://wa.me/18297457285?text=Cotizacion%20Ferreteria%20El%20Progreso%20(FUCDECPASA)',
    imageUrl: '/src/assets/images/ad_banner_ferreteria_1796705379627.jpg',
    placement: 'mid_banner',
    active: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    impressions: 980,
    clicks: 51,
    priority: 1,
  },
  {
    id: 'ad-clinica',
    sponsorName: 'Centro Médico y Farmacia Comunitaria',
    title: 'Consultas generales, laboratorio clínico y medicamentos accesibles',
    description:
      'Atención humana de lunes a sábado con descuentos en jornadas médicas coordinadas junto a la comunidad.',
    ctaText: 'Agendar consulta',
    targetUrl: 'https://wa.me/18297457285?text=Consulta%20Centro%20Medico%20(FUCDECPASA)',
    imageUrl: '/src/assets/images/ad_card_clinica_1796705381768.jpg',
    placement: 'infeed_card',
    active: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    impressions: 745,
    clicks: 42,
    priority: 1,
  },
];

export const DEFAULT_AD_PLANS: AdPlan[] = [
  {
    id: 'plan-portada',
    name: 'Banner Portada Principal',
    audience: 'Para comercios locales y marcas de alto impacto',
    priceLabel: 'RD$ 3,500',
    billingPeriod: 'por mes',
    dimensions: 'Banner Superior 16:9 · Máxima visibilidad',
    features: [
      'Posición fija debajo del bloque principal',
      'Enlace directo a tu WhatsApp o página web',
      'Reporte real de impresiones y clics desde el panel',
      'Mención en el cintillo informativo superior',
    ],
    active: true,
    highlighted: true,
  },
  {
    id: 'plan-intermedio',
    name: 'Banner Intermedio & Noticias',
    audience: 'Para negocios de barrio, farmacias y servicios',
    priceLabel: 'RD$ 2,000',
    billingPeriod: 'por mes',
    dimensions: 'Bloque Panorámico entre Galería y Noticias',
    features: [
      'Presencia entre las secciones más leídas',
      'Botón de acción directa con contador de clics',
      'Cambio de arte o promoción sin costo adicional',
    ],
    active: true,
    highlighted: false,
  },
  {
    id: 'plan-patrocinador',
    name: 'Patrocinador de Jornadas & Videos',
    audience: 'Para aliados sociales y patrocinadores deportivos',
    priceLabel: 'RD$ 5,500',
    billingPeriod: 'por mes',
    dimensions: 'Presencia integral + Nota en Blog Noticias',
    features: [
      'Banner en portada + tarjeta patrocinada en contenido',
      'Artículo promocional dedicado en /noticias',
      'Presencia en cobertura de torneos y entregas',
      'Estadísticas detalladas de CTR e impacto',
    ],
    active: true,
    highlighted: false,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: '1',
    title: 'Reconocimiento especial en el play del Hoyo del Chulín',
    category: 'deporte',
    imageUrl: 'https://lh3.googleusercontent.com/d/1wI61hAIcgN39IGdGV3fhEstB56cc-jid',
    createdAt: '2026-11-12',
  },
  {
    id: '2',
    title: 'Entrega de copa a jóvenes baloncelistas',
    category: 'deporte',
    imageUrl: 'https://lh3.googleusercontent.com/d/1ex5S5sh0G2n6dVivBG7DzSGTx42dRG76',
    createdAt: '2026-11-15',
  },
  {
    id: '3',
    title: 'Foto de grupo con jugadores y trofeo',
    category: 'deporte',
    imageUrl: 'https://lh3.googleusercontent.com/d/1cMU-2UrTKdMTAdISPisBceiGUwC--8OI',
    createdAt: '2026-11-18',
  },
  {
    id: '4',
    title: 'Comunidad de La Puya de Arroyo Hondo',
    category: 'comunidad',
    imageUrl: 'https://lh3.googleusercontent.com/d/1nAqKLsewcGz93NKQj0ze2VFQ9XEHh8YG',
    createdAt: '2026-11-20',
  },
  {
    id: '5',
    title: 'Encuentro con Junta de Vecinos de La Agustina',
    category: 'comunidad',
    imageUrl: 'https://lh3.googleusercontent.com/d/1QbLaQqdiqh7gKGEi0EnFO8yfCfrLpjqf',
    createdAt: '2026-11-22',
  },
  {
    id: '6',
    title: 'Actividad de las madres en el Club Payero',
    category: 'comunidad',
    imageUrl: 'https://lh3.googleusercontent.com/d/1oUW8Ha5uTI6aITnmIpm3g8yTgJOW2aMj',
    createdAt: '2026-11-25',
  },
  {
    id: '7',
    title: 'Explicando los proyectos en G&S Radio TV',
    category: 'medios',
    imageUrl: 'https://lh3.googleusercontent.com/d/1qfBMddLXVLWwy4vAa_IA8mSU3240uSWr',
    createdAt: '2026-11-28',
  },
  {
    id: '8',
    title: 'Jornada comunitaria y entrega de insumos',
    category: 'mas',
    imageUrl: 'https://lh3.googleusercontent.com/d/1NC4XXKzDxn6fiOZLdtnn5pzQ7O6BF87P',
    createdAt: '2026-12-01',
  },
];

export const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: 'v1',
    title: 'Entrevista Estelar con Ramón Peña Perelló',
    description: 'Conversación abierta sobre la obra de la Fundación FUCDECPASA y el compromiso barrial.',
    youtubeId: 'im1IIWbTuWw',
    featured: true,
  },
  {
    id: 'v2',
    title: 'Cobertura en Vivo: Recorrido Barrial',
    description: 'Recorrido directo por los callejones, canchas y juntas de vecinos en Santo Domingo.',
    youtubeId: 'fAWAD8RZvb8',
    featured: true,
  },
  {
    id: 'v3',
    title: 'Gran Encuentro Deportivo Juvenil',
    description: 'Apoyo a las pequeñas ligas, entrega de utilería y reconocimientos a jóvenes atletas.',
    youtubeId: 'Y5b7YIHZKQ0',
    featured: false,
  },
];

export const DEFAULT_NEWS: NewsPost[] = [
  {
    id: 'news-1',
    title: 'Gran jornada deportiva y entrega de utilería en el Hoyo del Chulín',
    slug: 'gran-jornada-deportiva-hoyo-del-chulin',
    category: 'Deporte & Juventud',
    summary:
      'Decenas de jóvenes recibieron uniformes, pelotas y reconocimientos durante el torneo comunitario respaldado por FUCDECPASA.',
    content:
      'Con la participación activa de padres, entrenadores y líderes comunitarios, la Fundación FUCDECPASA encabezada por Ramón Peña Perelló desarrolló una jornada deportiva integral en el play del Hoyo del Chulín.\n\nDurante la actividad se entregaron camisetas, copas y material deportivo para fortalecer las pequeñas ligas del sector, reafirmando que el deporte sigue siendo el camino más firme para alejar a la juventud de los vicios y fomentar la disciplina.\n\nLas familias agradecieron el seguimiento constante de Perelló Contigo, destacando que las promesas se cumplen directamente en el terreno.',
    imageUrl: '/src/assets/images/news_jornada_comunitaria_1796705382840.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=Y5b7YIHZKQ0',
    status: 'published',
    breaking: true,
    featuredInCarousel: true,
    views: 342,
    publishedAt: '2026-12-06',
  },
  {
    id: 'news-2',
    title: 'Encuentro con juntas de vecinos de La Puya y La Agustina',
    slug: 'encuentro-juntas-vecinos-la-puya-la-agustina',
    category: 'Comunidad',
    summary:
      'Levantamiento directo de prioridades en callejones, iluminación, operativos de fumigación y apoyo a hogares vulnerables.',
    content:
      'Representantes comunitarios de La Puya de Arroyo Hondo y La Agustina sostuvieron una mesa de trabajo con el equipo de FUCDECPASA para coordinar las próximas jornadas de asistencia.\n\nEntre los acuerdos inmediatos figuran operativos médicos preventivos, entrega de raciones alimenticias para adultos mayores y respaldo a madres solteras registradas en las juntas de vecinos.',
    imageUrl: 'https://lh3.googleusercontent.com/d/1nAqKLsewcGz93NKQj0ze2VFQ9XEHh8YG',
    status: 'published',
    breaking: false,
    featuredInCarousel: false,
    views: 218,
    publishedAt: '2026-12-03',
  },
  {
    id: 'news-3',
    title: 'Homenaje y entrega de canastillas a madres en el Club Payero',
    slug: 'homenaje-madres-club-payero',
    category: 'Obra Social',
    summary:
      'Madres de distintos sectores compartieron una tarde de respaldo solidario, alimentos y artículos de primera necesidad.',
    content:
      'El Club Payero recibió a cientos de madres en una jornada organizada por la Fundación FUCDECPASA y comerciantes patrocinadores aliados.\n\nCada participante recibió raciones alimenticias y artículos esenciales para el hogar en un ambiente de respeto, cercanía y alegría familiar.',
    imageUrl: 'https://lh3.googleusercontent.com/d/1oUW8Ha5uTI6aITnmIpm3g8yTgJOW2aMj',
    status: 'published',
    breaking: false,
    featuredInCarousel: false,
    views: 189,
    publishedAt: '2026-11-28',
  },
];

export const DEFAULT_CMS_SNAPSHOT: CmsSnapshot = {
  config: DEFAULT_CONFIG,
  ads: DEFAULT_ADS,
  adPlans: DEFAULT_AD_PLANS,
  gallery: DEFAULT_GALLERY,
  videos: DEFAULT_VIDEOS,
  news: DEFAULT_NEWS,
  messages: [],
};

export function createInitialAnalytics(): AnalyticsState {
  const today = new Date().toISOString().slice(0, 10);
  const history = [];
  for (let i = 6; i >= 1; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    history.push({
      date: iso,
      visits: 240 + ((i * 37) % 140),
      adClicks: 18 + ((i * 9) % 22),
    });
  }
  history.push({ date: today, visits: 1, adClicks: 0 });

  return {
    totalVisits: 14820,
    todayVisits: 1,
    todayDate: today,
    uniqueVisitors: 9640,
    whatsappClicks: 94,
    phoneClicks: 47,
    adImpressions: 2965,
    adClicks: 161,
    sectionViews: {
      inicio: 1,
      obras: 0,
      ejes: 0,
      galeria: 0,
      videos: 0,
      noticias: 0,
      contacto: 0,
    },
    dailyHistory: history,
  };
}
