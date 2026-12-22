export type FontPreset =
  | 'barlow'
  | 'oswald'
  | 'bricolage'
  | 'playfair'
  | 'outfit';

export type FontFamilyOption =
  | 'barlow'
  | 'oswald'
  | 'bricolage'
  | 'playfair'
  | 'outfit'
  | 'montserrat'
  | 'poppins'
  | 'jakarta'
  | 'dmsans'
  | 'publicsans'
  | 'manrope'
  | 'sourceserif';

export type FontWeightMode = 'normal' | 'bold' | 'black';

export type CardRadiusStyle = 'rounded' | 'soft' | 'sharp';

export type FontScale = 'compact' | 'normal' | 'large' | 'xlarge';

export type GalleryCategory = 'deporte' | 'comunidad' | 'medios' | 'mas';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  videoUrl?: string;
  featured: boolean;
}

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  imageUrl: string;
  videoUrl?: string;
  status: 'published' | 'draft';
  breaking: boolean;
  featuredInCarousel: boolean;
  views: number;
  publishedAt: string;
  fontPreset?: FontPreset;
}

export interface ContactMessage {
  id: string;
  nombre: string;
  sector: string;
  email: string;
  telefono?: string;
  motivo: string;
  mensaje: string;
  tipo: 'comunitario' | 'voluntariado' | 'donacion' | 'movimiento';
  leido: boolean;
  fecha: string;
}

export interface SiteConfig {
  brandTitle: string;
  brandSubtitle: string;
  bannerSmall: string;
  bannerTitle: string;
  bannerSlogan: string;
  heroKicker: string;
  heroTitle1: string;
  heroTitle2: string;
  heroLead: string;
  heroPunch: string;
  portraitUrl: string;
  phoneDisplay: string;
  whatsappNumber: string;
  emailContact: string;
  coverageZone: string;
  tickerItems: string[];
  blogInvisibleMode: boolean;
  showPublicVisitorCounter: boolean;
  visitorBaseOffset: number;
  adminPassword: string;
  fontPreset: FontPreset;
  fontScale: FontScale;
  headingFont?: FontFamilyOption;
  bodyFont?: FontFamilyOption;
  cardFont?: FontFamilyOption;
  fontWeightMode?: FontWeightMode;
  cardStyle?: CardRadiusStyle;
  publicDomainUrl?: string;
  lastSavedAt?: string;
}

export interface DailyVisitPoint {
  date: string;
  visits: number;
}

export interface AnalyticsState {
  totalVisits: number;
  todayVisits: number;
  todayDate: string;
  uniqueVisitors: number;
  whatsappClicks: number;
  phoneClicks: number;
  sectionViews: Record<string, number>;
  dailyHistory: DailyVisitPoint[];
}

export interface CmsSnapshot {
  config: SiteConfig;
  gallery: GalleryItem[];
  videos: VideoItem[];
  news: NewsPost[];
  messages: ContactMessage[];
}
