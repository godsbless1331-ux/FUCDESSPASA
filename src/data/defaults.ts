import {
  AnalyticsState,
  CmsSnapshot,
  FontFamilyOption,
  FontPreset,
  GalleryItem,
  NewsPost,
  SiteConfig,
  VideoItem,
} from '../types';

export const FONT_FAMILY_OPTIONS: {
  id: FontFamilyOption;
  label: string;
  category: string;
}[] = [
  { id: 'barlow', label: 'Barlow Condensed (Impacto)', category: 'Títulos' },
  { id: 'oswald', label: 'Oswald (Prensa / Movimiento)', category: 'Títulos' },
  { id: 'bricolage', label: 'Bricolage Grotesque (Moderna)', category: 'Títulos' },
  { id: 'playfair', label: 'Playfair Display (Editorial)', category: 'Títulos' },
  { id: 'outfit', label: 'Outfit (Geométrica)', category: 'Títulos' },
  { id: 'montserrat', label: 'Montserrat (Versátil / Fuerte)', category: 'Mixta' },
  { id: 'poppins', label: 'Poppins (Amigable / Clara)', category: 'Mixta' },
  { id: 'jakarta', label: 'Plus Jakarta Sans (Nítida)', category: 'Textos y Casillas' },
  { id: 'dmsans', label: 'DM Sans (Limpia)', category: 'Textos y Casillas' },
  { id: 'publicsans', label: 'Public Sans (Institucional)', category: 'Textos y Casillas' },
  { id: 'manrope', label: 'Manrope (Moderna / Tech)', category: 'Textos y Casillas' },
  { id: 'sourceserif', label: 'Source Serif 4 (Clásica)', category: 'Textos y Casillas' },
];

export const FONT_PRESETS: Record<
  FontPreset,
  {
    id: FontPreset;
    label: string;
    description: string;
    displayFont: string;
    bodyFont: string;
    headingId: FontFamilyOption;
    bodyId: FontFamilyOption;
    cardId: FontFamilyOption;
  }
> = {
  barlow: {
    id: 'barlow',
    label: 'Impacto Social (Barlow + Jakarta)',
    description: 'Titulares condensados fuertes y lectura moderna (Predeterminada).',
    displayFont: "'Barlow Condensed', Impact, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    headingId: 'barlow',
    bodyId: 'jakarta',
    cardId: 'jakarta',
  },
  oswald: {
    id: 'oswald',
    label: 'Movimiento Urbano (Oswald + Public)',
    description: 'Estilo directo de campaña social y prensa comunitaria.',
    displayFont: "'Oswald', Impact, sans-serif",
    bodyFont: "'Public Sans', system-ui, sans-serif",
    headingId: 'oswald',
    bodyId: 'publicsans',
    cardId: 'publicsans',
  },
  bricolage: {
    id: 'bricolage',
    label: 'Comunidad Moderna (Bricolage + DM Sans)',
    description: 'Trazos expresivos y cálidos con excelente legibilidad.',
    displayFont: "'Bricolage Grotesque', system-ui, sans-serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingId: 'bricolage',
    bodyId: 'dmsans',
    cardId: 'dmsans',
  },
  playfair: {
    id: 'playfair',
    label: 'Editorial Clásica (Playfair + Source Serif)',
    description: 'Elegancia periodística e institucional para crónicas y notas.',
    displayFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Source Serif 4', Georgia, serif",
    headingId: 'playfair',
    bodyId: 'sourceserif',
    cardId: 'jakarta',
  },
  outfit: {
    id: 'outfit',
    label: 'Limpia Contemporánea (Outfit + Manrope)',
    description: 'Geométrica, balanceada y nítida para portales institucionales y noticias.',
    displayFont: "'Outfit', system-ui, sans-serif",
    bodyFont: "'Manrope', system-ui, sans-serif",
    headingId: 'outfit',
    bodyId: 'manrope',
    cardId: 'poppins',
  },
};

export const DEFAULT_CONFIG: SiteConfig = {
  brandTitle: 'FUCDECPASA',
  brandSubtitle: 'Perelló Contigo',
  bannerSmall: 'Fundación FUCDECPASA · Santo Domingo',
  bannerTitle: 'Perelló Contigo',
  bannerSlogan: 'Obras que se ven, soluciones que se sienten en el barrio',
  heroKicker: 'Fundación FUCDECPASA · Movimiento Político y Social Perelló Contigo',
  heroTitle1: 'La Fundación que',
  heroTitle2: 'camina contigo',
  heroLead:
    'La Fundación FUCDECPASA y el movimiento de Ramón Peña (Perelló) llevan acción social directa a los callejones y canchas: torneos de béisbol y básquetbol, operativos médicos, apoyo directo a madres solteras y jornadas comunitarias de corazón.',
  heroPunch: 'FUCDECPASA hace. Perelló Contigo cumple en el terreno.',
  portraitUrl: 'https://lh3.googleusercontent.com/d/1fvwaEjtRN6EIO1E_joUarQmNjxwS-Czr',
  phoneDisplay: '829-745-7285',
  whatsappNumber: '18297457285',
  emailContact: 'contacto@fucdecpasa.org',
  coverageZone: 'Santo Domingo · La Puya, La Agustina, Hoyo del Chulín',
  publicDomainUrl: 'https://movimientoperello.online',
  tickerItems: [
    'Fundación FUCDECPASA · ONG Sin Fines de Lucro',
    'Ramón Peña (Perelló) · Movimiento Político y Social',
    'Obra Social Comunitaria Real',
    'Deporte y Juventud Barrial',
    'Jornadas Médicas en La Puya · La Agustina · Hoyo del Chulín',
    'Súmate como Voluntario o Apoya una Causa Barrial',
  ],
  blogInvisibleMode: false,
  showPublicVisitorCounter: true,
  visitorBaseOffset: 14820,
  adminPassword: '20262026',
  fontPreset: 'barlow',
  fontScale: 'normal',
  headingFont: 'barlow',
  bodyFont: 'jakarta',
  cardFont: 'jakarta',
  fontWeightMode: 'bold',
  cardStyle: 'rounded',
};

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
      'El Club Payero recibió a cientos de madres en una jornada organizada por la Fundación FUCDECPASA y voluntarios solidarios de la comunidad.\n\nCada participante recibió raciones alimenticias y artículos esenciales para el hogar en un ambiente de respeto, cercanía y alegría familiar.',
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
    });
  }
  history.push({ date: today, visits: 1 });

  return {
    totalVisits: 14820,
    todayVisits: 1,
    todayDate: today,
    uniqueVisitors: 9640,
    whatsappClicks: 94,
    phoneClicks: 47,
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
