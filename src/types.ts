export type AdPlacement =
  | 'header_leaderboard'
  | 'mid_banner'
  | 'infeed_card'
  | 'footer_sponsor';

export type FontPreset =
  | 'barlow'
  | 'oswald'
  | 'bricolage'
  | 'playfair'
  | 'outfit';

export type FontScale = 'compact' | 'normal' | 'large';

export interface AdCampaign {
  id: string;
  sponsorName: string;
  title: string;
  description: string;
  ctaText: string;
  targetUrl: string;
  imageUrl: string;
  placement: AdPlacement;
  active: boolean;
  startDate: string;
  endDate: string;
  impressions: number;
  clicks: number;
  priority: number;
  fontPreset?: FontPreset;
}

export interface AdPlan {
  id: string;
  name: string;
  audience: string;
  priceLabel: string;
  billingPeriod: string;
  dimensions: string;
  features: string[];
  active: boolean;
  highlighted: boolean;
}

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
  tipo: 'comunitario' | 'publicidad' | 'voluntariado' | 'donacion';
  planInteres?: string;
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
  lastSavedAt?: string;
}

export interface DailyVisitPoint {
  date: string;
  visits: number;
  adClicks: number;
}

export interface AnalyticsState {
  totalVisits: number;
  todayVisits: number;
  todayDate: string;
  uniqueVisitors: number;
  whatsappClicks: number;
  phoneClicks: number;
  adImpressions: number;
  adClicks: number;
  sectionViews: Record<string, number>;
  dailyHistory: DailyVisitPoint[];
}

export interface CmsSnapshot {
  config: SiteConfig;
  ads: AdCampaign[];
  adPlans: AdPlan[];
  gallery: GalleryItem[];
  videos: VideoItem[];
  news: NewsPost[];
  messages: ContactMessage[];
}
