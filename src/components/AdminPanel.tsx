import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Check,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  Inbox,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Share2,
  Sliders,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_CMS_SNAPSHOT, FONT_PRESETS } from '../data/defaults';
import {
  AdCampaign,
  AdPlacement,
  AdPlan,
  AnalyticsState,
  CmsSnapshot,
  FontPreset,
  FontScale,
  GalleryCategory,
  NewsPost,
} from '../types';
import {
  compressImageFile,
  extractYoutubeId,
  slugify,
  syncCmsToSupabase,
} from '../utils/storage';
import { ResilientImage } from './ResilientImage';

export type AdminTabId =
  | 'general'
  | 'visitas'
  | 'publicidad'
  | 'planes'
  | 'galeria'
  | 'noticias'
  | 'mensajes';

interface AdminPanelProps {
  isOpen: boolean;
  isAuthenticated: boolean;
  initialTab: AdminTabId;
  snapshot: CmsSnapshot;
  analytics: AnalyticsState;
  activeUsersCount: number;
  onAuthenticate: (password: string) => boolean;
  onLogout: () => void;
  onClose: () => void;
  onUpdateSnapshot: (next: CmsSnapshot, toastMsg?: string) => void;
  onResetAnalytics: () => void;
  onNavigateNews: (slug: string | null) => void;
  onNotify: (msg: string, tone?: 'ok' | 'error' | 'info') => void;
}

const PLACEMENT_OPTIONS: { value: AdPlacement; label: string }[] = [
  { value: 'header_leaderboard', label: 'Banner Superior (Portada)' },
  { value: 'mid_banner', label: 'Banner Panorámico Intermedio' },
  { value: 'infeed_card', label: 'Tarjeta Patrocinada (Videos/Noticias)' },
  { value: 'footer_sponsor', label: 'Patrocinador Pie de Página' },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  isAuthenticated,
  initialTab,
  snapshot,
  analytics,
  activeUsersCount,
  onAuthenticate,
  onLogout,
  onClose,
  onUpdateSnapshot,
  onResetAnalytics,
  onNavigateNews,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTab);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'ok' | 'local'>('idle');
  const [confirmReset, setConfirmReset] = useState(false);

  // Sync tab if initialTab changes when opening
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setAuthError('');
    }
  }, [isOpen, initialTab]);

  // --- Local form states for quick additions ---
  // New Ad
  const [newAdSponsor, setNewAdSponsor] = useState('');
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdDesc, setNewAdDesc] = useState('');
  const [newAdCta, setNewAdCta] = useState('Contactar ahora');
  const [newAdUrl, setNewAdUrl] = useState('');
  const [newAdPlacement, setNewAdPlacement] = useState<AdPlacement>('header_leaderboard');
  const [newAdImage, setNewAdImage] = useState('');
  const [newAdFont, setNewAdFont] = useState<FontPreset | ''>('');

  // New Gallery Photo
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCat, setNewPhotoCat] = useState<GalleryCategory>('comunidad');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  // New Video
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoDesc, setNewVideoDesc] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');

  // New Plan
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState('RD$ 2,500');
  const [newPlanAudience, setNewPlanAudience] = useState('');
  const [newPlanDims, setNewPlanDims] = useState('');
  const [newPlanFeatures, setNewPlanFeatures] = useState('');

  // News Search & Filter
  const [newsSearch, setNewsSearch] = useState('');
  const [messageFilter, setMessageFilter] = useState<
    'todos' | 'comunitario' | 'donacion' | 'voluntariado' | 'publicidad'
  >('todos');

  const unreadMessages = useMemo(
    () => snapshot.messages.filter((m) => !m.leido).length,
    [snapshot.messages]
  );

  const totalAdImpressions = useMemo(
    () => snapshot.ads.reduce((acc, ad) => acc + ad.impressions, 0),
    [snapshot.ads]
  );
  const totalAdClicks = useMemo(
    () => snapshot.ads.reduce((acc, ad) => acc + ad.clicks, 0),
    [snapshot.ads]
  );

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onAuthenticate(passwordInput);
    if (ok) {
      setPasswordInput('');
      setAuthError('');
    } else {
      setAuthError('Contraseña incorrecta. Verifica e intenta de nuevo.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Acceso al Panel de Control"
      >
        <div className="bg-[#090e26] border border-[#243266] rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/40 flex items-center justify-center text-[#FF6B00]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white">
                  Panel de Control Total
                </h2>
                <p className="text-xs text-slate-400">Acceso protegido · FUCDECPASA</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Contraseña de administración
              </label>
              <input
                type="password"
                autoFocus
                required
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setAuthError('');
                }}
                placeholder="Introduce la contraseña"
                className="w-full px-4 py-3 rounded-xl bg-[#050817] border border-[#27366d] text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
              {authError && (
                <p className="text-xs text-rose-400 mt-2 font-medium">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#ff7d1f] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Entrar al Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- Handlers inside Authenticated Panel ---
  const handleSaveAndSync = async () => {
    onUpdateSnapshot(snapshot, 'Cambios guardados correctamente en el portal.');
    setSyncStatus('syncing');
    const res = await syncCmsToSupabase(snapshot);
    setSyncStatus(res.synced ? 'ok' : 'local');
  };

  const handleUploadCompressedImage = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1280, 0.82);
      onDone(compressed);
      onNotify('Imagen optimizada y lista.', 'ok');
    } catch {
      onNotify('No se pudo procesar la imagen.', 'error');
    }
  };

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdSponsor.trim() || !newAdTitle.trim()) {
      onNotify('Completa al menos el patrocinador y el titular del anuncio.', 'error');
      return;
    }
    const newAd: AdCampaign = {
      id: `ad-${Date.now()}`,
      sponsorName: newAdSponsor.trim(),
      title: newAdTitle.trim(),
      description: newAdDesc.trim(),
      ctaText: newAdCta.trim() || 'Ver promoción',
      targetUrl: newAdUrl.trim() || `https://wa.me/${snapshot.config.whatsappNumber}`,
      imageUrl: newAdImage.trim() || '/src/assets/images/ad_banner_supermercado_1796705380295.jpg',
      placement: newAdPlacement,
      active: true,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '2027-12-31',
      impressions: 0,
      clicks: 0,
      priority: 1,
      fontPreset: newAdFont || undefined,
    };
    onUpdateSnapshot(
      { ...snapshot, ads: [newAd, ...snapshot.ads] },
      'Anuncio publicitario publicado.'
    );
    setNewAdSponsor('');
    setNewAdTitle('');
    setNewAdDesc('');
    setNewAdUrl('');
    setNewAdImage('');
    setNewAdFont('');
  };

  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoUrl.trim()) {
      onNotify('Sube una foto desde tu PC o pega un enlace de imagen.', 'error');
      return;
    }
    onUpdateSnapshot(
      {
        ...snapshot,
        gallery: [
          {
            id: `photo-${Date.now()}`,
            title: newPhotoTitle.trim() || 'Jornada comunitaria FUCDECPASA',
            category: newPhotoCat,
            imageUrl: newPhotoUrl.trim(),
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...snapshot.gallery,
        ],
      },
      'Fotografía agregada a la galería.'
    );
    setNewPhotoTitle('');
    setNewPhotoUrl('');
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    const yt = extractYoutubeId(newVideoUrl);
    if (!yt || !newVideoTitle.trim()) {
      onNotify('Ingresa un título y enlace o ID de YouTube.', 'error');
      return;
    }
    onUpdateSnapshot(
      {
        ...snapshot,
        videos: [
          {
            id: `vid-${Date.now()}`,
            title: newVideoTitle.trim(),
            description: newVideoDesc.trim() || 'Cobertura Fundación FUCDECPASA',
            youtubeId: yt,
            featured: true,
          },
          ...snapshot.videos,
        ],
      },
      'Video agregado al portal.'
    );
    setNewVideoTitle('');
    setNewVideoDesc('');
    setNewVideoUrl('');
  };

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanName.trim() || !newPlanPrice.trim()) return;
    const plan: AdPlan = {
      id: `plan-${Date.now()}`,
      name: newPlanName.trim(),
      audience: newPlanAudience.trim() || 'Para negocios y patrocinadores',
      priceLabel: newPlanPrice.trim(),
      billingPeriod: 'por mes',
      dimensions: newPlanDims.trim() || 'Espacio destacado en el portal',
      features: newPlanFeatures
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      active: true,
      highlighted: false,
    };
    onUpdateSnapshot(
      { ...snapshot, adPlans: [...snapshot.adPlans, plan] },
      'Plan publicitario creado.'
    );
    setNewPlanName('');
    setNewPlanAudience('');
    setNewPlanDims('');
    setNewPlanFeatures('');
  };

  const handleCreateTodayNews = () => {
    const today = new Date().toISOString().slice(0, 10);
    const title = `Jornada comunitaria FUCDECPASA (${today})`;
    const post: NewsPost = {
      id: `news-${Date.now()}`,
      title,
      slug: `${slugify(title)}-${Date.now().toString().slice(-4)}`,
      category: 'Comunidad',
      summary: 'Resumen breve de la actividad realizada hoy junto a los vecinos.',
      content: 'Escribe aquí el desarrollo completo de la noticia o jornada comunitaria...',
      imageUrl: '/src/assets/images/news_jornada_comunitaria_1796705382840.jpg',
      status: 'published',
      breaking: false,
      featuredInCarousel: false,
      views: 0,
      publishedAt: today,
    };
    onUpdateSnapshot(
      { ...snapshot, news: [post, ...snapshot.news] },
      'Nueva noticia creada. Puedes editar su titular y contenido abajo.'
    );
  };

  const updateNewsPost = (id: string, patch: Partial<NewsPost>) => {
    onUpdateSnapshot({
      ...snapshot,
      news: snapshot.news.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    });
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    onNotify(`${label} copiado al portapapeles.`, 'ok');
  };

  const downloadJson = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  };

  const exportMessagesCsv = () => {
    if (!snapshot.messages.length) {
      onNotify('No hay mensajes para exportar.', 'info');
      return;
    }
    const header = 'Fecha,Tipo,Nombre,Sector,Telefono,Email,Motivo,Mensaje\n';
    const rows = snapshot.messages
      .map(
        (m) =>
          `"${m.fecha}","${m.tipo}","${m.nombre}","${m.sector}","${m.telefono || ''}","${m.email}","${m.motivo}","${m.mensaje.replace(/"/g, '""')}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mensajes-fucdecpasa-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<CmsSnapshot>;
        if (!parsed.config || !Array.isArray(parsed.gallery)) {
          onNotify('El archivo JSON no tiene un formato válido.', 'error');
          return;
        }
        onUpdateSnapshot(
          {
            ...DEFAULT_CMS_SNAPSHOT,
            ...parsed,
          } as CmsSnapshot,
          'Respaldo restaurado exitosamente.'
        );
      } catch {
        onNotify('Error al leer el archivo de respaldo.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const filteredNews = snapshot.news.filter((n) => {
    const q = newsSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.category.toLowerCase().includes(q) ||
      n.publishedAt.includes(q)
    );
  });

  const filteredMessages = snapshot.messages.filter(
    (m) => messageFilter === 'todos' || m.tipo === messageFilter
  );

  const tabs: { id: AdminTabId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'general', label: 'General & Teléfonos', icon: <Sliders className="w-4 h-4" /> },
    { id: 'visitas', label: 'Visitas & Contador', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'publicidad', label: 'Publicidad & Anuncios', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'planes', label: 'Planes & Tarifas', icon: <Settings className="w-4 h-4" /> },
    { id: 'galeria', label: 'Galería & Videos', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'noticias', label: 'Blog Noticias', icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'mensajes',
      label: 'Mensajes & Nube',
      icon: <Inbox className="w-4 h-4" />,
      badge: unreadMessages || undefined,
    },
  ];

  const publishedNewsCount = snapshot.news.filter((n) => n.status === 'published').length;
  const maxSectionCount = Math.max(
    1,
    ...Object.values(analytics.sectionViews || { inicio: 1 })
  );
  const maxDailyVisits = Math.max(
    1,
    ...(analytics.dailyHistory || []).map((d) => d.visits)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Panel de Control Total"
    >
      <div className="bg-[#080d22] border border-[#243266] rounded-2xl w-full max-w-[1260px] h-[94vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Top Header Bar (inspired directly by screenshot) */}
        <div className="px-5 py-4 bg-[#060919] border-b border-[#1c2652] flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-black text-white leading-none">
              Panel de Control Total · FUCDECPASA
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Sube imágenes optimizadas desde tu PC, gestiona anuncios publicitarios, contador de visitas y noticias diarias.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSaveAndSync}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Guardar Cambios
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Salir
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Cerrar panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Clean Status Bar (Never shows false cloud errors) */}
        <div className="px-5 py-2 bg-[#0b112c] border-b border-[#1a244d] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-300">
            {syncStatus === 'syncing'
              ? 'Guardando y sincronizando cambios...'
              : syncStatus === 'ok'
                ? 'Guardado local y sincronizado con la nube.'
                : 'Guardado automático local activo (listo para Cloudflare Pages).'}
          </span>
          <span className="font-mono-num text-slate-400">
            {snapshot.config.lastSavedAt
              ? `Último guardado: ${new Date(snapshot.config.lastSavedAt).toLocaleTimeString('es-DO')}`
              : 'Sesión activa'}
          </span>
        </div>

        {/* Horizontal Tab Bar */}
        <div className="px-5 py-3 bg-[#070b1e] border-b border-[#1b244e] flex items-center gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0284c7] text-white'
                    : 'bg-[#10183c] text-slate-300 hover:bg-[#16204f] hover:text-white border border-[#222f63]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge ? (
                  <span className="ml-1 px-1.5 py-0.5 rounded bg-[#FF6B00] text-white text-[11px] font-mono-num">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: GENERAL & TELÉFONOS */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-4">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Identidad y Portada Principal
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs text-slate-300 block">
                      Nombre de la Marca
                      <input
                        type="text"
                        value={snapshot.config.brandTitle}
                        onChange={(e) =>
                          onUpdateSnapshot({
                            ...snapshot,
                            config: { ...snapshot.config, brandTitle: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                      />
                    </label>
                    <label className="text-xs text-slate-300 block">
                      Subtítulo / Lema Corto
                      <input
                        type="text"
                        value={snapshot.config.brandSubtitle}
                        onChange={(e) =>
                          onUpdateSnapshot({
                            ...snapshot,
                            config: { ...snapshot.config, brandSubtitle: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                      />
                    </label>
                  </div>

                  <label className="text-xs text-slate-300 block">
                    Titular Línea 1
                    <input
                      type="text"
                      value={snapshot.config.heroTitle1}
                      onChange={(e) =>
                        onUpdateSnapshot({
                          ...snapshot,
                          config: { ...snapshot.config, heroTitle1: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    />
                  </label>

                  <label className="text-xs text-slate-300 block">
                    Titular Línea 2 (Destacado)
                    <input
                      type="text"
                      value={snapshot.config.heroTitle2}
                      onChange={(e) =>
                        onUpdateSnapshot({
                          ...snapshot,
                          config: { ...snapshot.config, heroTitle2: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    />
                  </label>

                  <label className="text-xs text-slate-300 block">
                    Descripción Principal
                    <textarea
                      rows={3}
                      value={snapshot.config.heroLead}
                      onChange={(e) =>
                        onUpdateSnapshot({
                          ...snapshot,
                          config: { ...snapshot.config, heroLead: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    />
                  </label>

                  <label className="text-xs text-slate-300 block">
                    Frase de Impacto
                    <input
                      type="text"
                      value={snapshot.config.heroPunch}
                      onChange={(e) =>
                        onUpdateSnapshot({
                          ...snapshot,
                          config: { ...snapshot.config, heroPunch: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    />
                  </label>

                  {/* Selector de Tipografía de Letras */}
                  <div className="pt-3 border-t border-[#1e2a5b] space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#00d1ff]">
                      <Type className="w-4 h-4" />
                      Tipografía de Letras del Portal
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="text-xs text-slate-300 block">
                        Estilo de Letra (Títulos y Textos)
                        <select
                          value={snapshot.config.fontPreset || 'barlow'}
                          onChange={(e) =>
                            onUpdateSnapshot({
                              ...snapshot,
                              config: {
                                ...snapshot.config,
                                fontPreset: e.target.value as FontPreset,
                              },
                            })
                          }
                          className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                        >
                          {Object.values(FONT_PRESETS).map((preset) => (
                            <option key={preset.id} value={preset.id}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs text-slate-300 block">
                        Tamaño Base de Lectura
                        <select
                          value={snapshot.config.fontScale || 'normal'}
                          onChange={(e) =>
                            onUpdateSnapshot({
                              ...snapshot,
                              config: {
                                ...snapshot.config,
                                fontScale: e.target.value as FontScale,
                              },
                            })
                          }
                          className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                        >
                          <option value="compact">Compacta (15px)</option>
                          <option value="normal">Estándar (16px)</option>
                          <option value="large">Grande / Accesible (17.5px)</option>
                        </select>
                      </label>
                    </div>

                    <div
                      className={`p-3.5 rounded-xl bg-[#050817] border border-[#243266] font-preset-${
                        snapshot.config.fontPreset || 'barlow'
                      } font-preset-scope`}
                    >
                      <p className="text-[11px] text-slate-400 mb-1">
                        Vista previa en vivo ({FONT_PRESETS[snapshot.config.fontPreset || 'barlow'].description})
                      </p>
                      <h4 className="font-display text-2xl font-extrabold text-white leading-tight">
                        {snapshot.config.heroTitle1} {snapshot.config.heroTitle2}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                        {snapshot.config.heroLead}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-4">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Teléfonos, Contador y Seguridad
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs text-slate-300 block">
                      Teléfono Oficial (Visible)
                      <input
                        type="text"
                        value={snapshot.config.phoneDisplay}
                        onChange={(e) =>
                          onUpdateSnapshot({
                            ...snapshot,
                            config: { ...snapshot.config, phoneDisplay: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white font-mono-num"
                      />
                    </label>
                    <label className="text-xs text-slate-300 block">
                      WhatsApp (Solo números con código país)
                      <input
                        type="text"
                        value={snapshot.config.whatsappNumber}
                        onChange={(e) =>
                          onUpdateSnapshot({
                            ...snapshot,
                            config: { ...snapshot.config, whatsappNumber: e.target.value },
                          })
                        }
                        className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white font-mono-num"
                      />
                    </label>
                  </div>

                  <label className="text-xs text-slate-300 block">
                    Correo Electrónico de Contacto
                    <input
                      type="email"
                      value={snapshot.config.emailContact}
                      onChange={(e) =>
                        onUpdateSnapshot({
                          ...snapshot,
                          config: { ...snapshot.config, emailContact: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    />
                  </label>

                  <label className="text-xs text-slate-300 block">
                    Zona de Cobertura
                    <input
                      type="text"
                      value={snapshot.config.coverageZone}
                      onChange={(e) =>
                        onUpdateSnapshot({
                          ...snapshot,
                          config: { ...snapshot.config, coverageZone: e.target.value },
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    />
                  </label>

                  <div className="pt-2 border-t border-[#1e2a5b] space-y-3">
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <span className="text-sm font-medium text-slate-200">
                        Mostrar contador de visitas público en la página
                      </span>
                      <input
                        type="checkbox"
                        checked={snapshot.config.showPublicVisitorCounter}
                        onChange={(e) =>
                          onUpdateSnapshot({
                            ...snapshot,
                            config: {
                              ...snapshot.config,
                              showPublicVisitorCounter: e.target.checked,
                            },
                          })
                        }
                        className="w-4 h-4 accent-[#FF6B00]"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="text-xs text-slate-300 block">
                        Base inicial del contador
                        <input
                          type="number"
                          value={snapshot.config.visitorBaseOffset}
                          onChange={(e) =>
                            onUpdateSnapshot({
                              ...snapshot,
                              config: {
                                ...snapshot.config,
                                visitorBaseOffset: Math.max(0, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white font-mono-num"
                        />
                      </label>
                      <label className="text-xs text-slate-300 block">
                        Contraseña del Panel Admin
                        <input
                          type="text"
                          value={snapshot.config.adminPassword}
                          onChange={(e) =>
                            onUpdateSnapshot({
                              ...snapshot,
                              config: { ...snapshot.config, adminPassword: e.target.value },
                            })
                          }
                          className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white font-mono-num"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-3">
                <h3 className="font-display text-2xl font-bold text-white">
                  Cintillo Informativo Superior (En Directo)
                </h3>
                <p className="text-xs text-slate-400">
                  Separa cada mensaje con una nueva línea.
                </p>
                <textarea
                  rows={4}
                  value={snapshot.config.tickerItems.join('\n')}
                  onChange={(e) =>
                    onUpdateSnapshot({
                      ...snapshot,
                      config: {
                        ...snapshot.config,
                        tickerItems: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />
              </div>
            </div>
          )}

          {/* TAB 2: VISITAS & CONTADOR */}
          {activeTab === 'visitas' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl font-extrabold text-white">
                    Contador de Visitas y Rendimiento en Tiempo Real
                  </h3>
                  <p className="text-xs text-slate-400">
                    Registro real por sesión, clics en WhatsApp, lecturas de noticias y métricas publicitarias.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadJson(
                        analytics,
                        `analitica-fucdecpasa-${new Date().toISOString().slice(0, 10)}.json`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Exportar Reporte JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAnalytics();
                      onNotify('Contadores de sesión reiniciados.', 'info');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-950/60 border border-rose-700/60 hover:bg-rose-900/60 text-xs font-semibold text-rose-200 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reiniciar Métricas
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4">
                  <span className="text-xs text-emerald-400 font-semibold">Pestañas activas</span>
                  <div className="font-mono-num text-3xl font-bold text-white mt-1">
                    {activeUsersCount}
                  </div>
                  <span className="text-xs text-slate-400">Conectados ahora</span>
                </div>
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4">
                  <span className="text-xs text-slate-400 font-semibold">Visitas totales</span>
                  <div className="font-mono-num text-3xl font-bold text-white mt-1">
                    {analytics.totalVisits.toLocaleString('es-DO')}
                  </div>
                  <span className="text-xs text-[#00d1ff]">Acumulado histórico</span>
                </div>
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4">
                  <span className="text-xs text-slate-400 font-semibold">Visitas hoy</span>
                  <div className="font-mono-num text-3xl font-bold text-[#00d1ff] mt-1">
                    {analytics.todayVisits.toLocaleString('es-DO')}
                  </div>
                  <span className="text-xs text-slate-400">{analytics.todayDate}</span>
                </div>
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4">
                  <span className="text-xs text-slate-400 font-semibold">Clics WhatsApp / Tel</span>
                  <div className="font-mono-num text-3xl font-bold text-emerald-400 mt-1">
                    {(analytics.whatsappClicks + analytics.phoneClicks).toLocaleString('es-DO')}
                  </div>
                  <span className="text-xs text-slate-400">
                    WA {analytics.whatsappClicks} · Tel {analytics.phoneClicks}
                  </span>
                </div>
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4">
                  <span className="text-xs text-slate-400 font-semibold">CTR Publicitario</span>
                  <div className="font-mono-num text-3xl font-bold text-[#FF6B00] mt-1">
                    {totalAdImpressions > 0
                      ? ((totalAdClicks / totalAdImpressions) * 100).toFixed(2)
                      : '0.00'}
                    %
                  </div>
                  <span className="text-xs text-slate-400">
                    {totalAdClicks.toLocaleString('es-DO')} clics / {totalAdImpressions.toLocaleString('es-DO')} imp.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 7-day Traffic Bar Chart */}
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5">
                  <h4 className="font-display text-2xl font-bold text-white mb-4">
                    Tráfico de los Últimos Días
                  </h4>
                  <div className="flex items-end gap-2 h-44 pt-4">
                    {analytics.dailyHistory.slice(-7).map((day) => {
                      const heightPct = Math.max(8, Math.round((day.visits / maxDailyVisits) * 100));
                      return (
                        <div
                          key={day.date}
                          className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full"
                        >
                          <span className="font-mono-num text-[11px] text-slate-300">
                            {day.visits}
                          </span>
                          <div className="w-full bg-[#070b1f] rounded-t-md h-full flex items-end overflow-hidden">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full bg-gradient-to-t from-[#FF6B00] to-amber-400 rounded-t-md transition-all"
                            />
                          </div>
                          <span className="font-mono-num text-[10px] text-slate-400">
                            {day.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section Views */}
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-3">
                  <h4 className="font-display text-2xl font-bold text-white mb-2">
                    Lecturas por Sección del Portal
                  </h4>
                  {Object.entries(analytics.sectionViews).map(([sectionKey, count]) => {
                    const widthPct = Math.max(4, Math.round((count / maxSectionCount) * 100));
                    return (
                      <div key={sectionKey} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="capitalize font-medium text-slate-200">
                            {sectionKey}
                          </span>
                          <span className="font-mono-num text-slate-300">
                            {count.toLocaleString('es-DO')} vistas
                          </span>
                        </div>
                        <div className="h-2 bg-[#06091a] rounded-full overflow-hidden">
                          <div
                            style={{ width: `${widthPct}%` }}
                            className="h-full bg-[#00d1ff] rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PUBLICIDAD & ANUNCIOS */}
          {activeTab === 'publicidad' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddAd}
                className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      Crear Nuevo Anuncio Publicitario
                    </h3>
                    <p className="text-xs text-slate-400">
                      Sube un arte publicitario desde tu PC o pega una URL y elige dónde aparecerá en la página.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={newAdSponsor}
                    onChange={(e) => setNewAdSponsor(e.target.value)}
                    placeholder="Nombre del patrocinador / comercio"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <select
                    value={newAdPlacement}
                    onChange={(e) => setNewAdPlacement(e.target.value as AdPlacement)}
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  >
                    {PLACEMENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newAdCta}
                    onChange={(e) => setNewAdCta(e.target.value)}
                    placeholder="Texto del botón (Ej: Ver oferta)"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newAdTitle}
                    onChange={(e) => setNewAdTitle(e.target.value)}
                    placeholder="Titular principal del anuncio"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <input
                    type="url"
                    value={newAdUrl}
                    onChange={(e) => setNewAdUrl(e.target.value)}
                    placeholder="Enlace destino (https://... o https://wa.me/...)"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                </div>

                <textarea
                  rows={2}
                  value={newAdDesc}
                  onChange={(e) => setNewAdDesc(e.target.value)}
                  placeholder="Descripción breve de la promoción o servicio..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={newAdFont}
                    onChange={(e) => setNewAdFont(e.target.value as FontPreset | '')}
                    aria-label="Tipografía del anuncio"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-xs sm:text-sm text-white"
                  >
                    <option value="">Tipografía: Igual que el portal</option>
                    {Object.values(FONT_PRESETS).map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        Letra: {preset.label}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Subir imagen del anuncio (PC)
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadCompressedImage(e.target.files?.[0], (url) =>
                          setNewAdImage(url)
                        )
                      }
                    />
                  </label>
                  <input
                    type="text"
                    value={newAdImage}
                    onChange={(e) => setNewAdImage(e.target.value)}
                    placeholder="O pega URL de la imagen publicitaria"
                    className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-sm font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Publicar Anuncio
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                <h3 className="font-display text-2xl font-bold text-white">
                  Campañas Publicitarias Activas y Pausadas ({snapshot.ads.length})
                </h3>
                {snapshot.ads.map((ad) => {
                  const ctr =
                    ad.impressions > 0 ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : '0.00';
                  return (
                    <div
                      key={ad.id}
                      className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-24 h-16 rounded-lg overflow-hidden shrink-0 bg-[#050817]">
                          <ResilientImage
                            src={ad.imageUrl}
                            alt={ad.sponsorName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span
                              className={`font-semibold ${
                                ad.active ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {ad.active ? 'Activo' : 'Pausado'}
                            </span>
                            <span>·</span>
                            <span>{ad.sponsorName}</span>
                            <span>·</span>
                            <span>
                              {PLACEMENT_OPTIONS.find((p) => p.value === ad.placement)?.label}
                            </span>
                          </div>
                          <h4 className="font-display text-xl font-bold text-white truncate">
                            {ad.title}
                          </h4>
                          <div className="flex flex-wrap gap-4 text-xs text-slate-300 font-mono-num mt-1">
                            <span>Impresiones: {ad.impressions.toLocaleString('es-DO')}</span>
                            <span>Clics: {ad.clicks.toLocaleString('es-DO')}</span>
                            <span className="text-[#FF6B00]">CTR: {ctr}%</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={ad.fontPreset || ''}
                          onChange={(e) =>
                            onUpdateSnapshot({
                              ...snapshot,
                              ads: snapshot.ads.map((item) =>
                                item.id === ad.id
                                  ? {
                                      ...item,
                                      fontPreset: (e.target.value as FontPreset) || undefined,
                                    }
                                  : item
                              ),
                            })
                          }
                          aria-label={`Tipografía de ${ad.sponsorName}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#050817] border border-[#25336a] text-xs text-slate-200"
                        >
                          <option value="">Letra: General</option>
                          {Object.values(FONT_PRESETS).map((preset) => (
                            <option key={preset.id} value={preset.id}>
                              {preset.label.split(' (')[0]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSnapshot({
                              ...snapshot,
                              ads: snapshot.ads.map((item) =>
                                item.id === ad.id ? { ...item, active: !item.active } : item
                              ),
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            ad.active
                              ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                          }`}
                        >
                          {ad.active ? 'Pausar' : 'Activar'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSnapshot(
                              {
                                ...snapshot,
                                ads: snapshot.ads.filter((item) => item.id !== ad.id),
                              },
                              'Anuncio eliminado.'
                            )
                          }
                          className="p-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                          aria-label="Eliminar anuncio"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: PLANES & TARIFAS */}
          {activeTab === 'planes' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddPlan}
                className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-4"
              >
                <h3 className="font-display text-2xl font-bold text-white">
                  Añadir Plan o Tarifa Publicitaria
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={newPlanName}
                    onChange={(e) => setNewPlanName(e.target.value)}
                    placeholder="Nombre del plan (Ej: Banner Lateral)"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <input
                    type="text"
                    required
                    value={newPlanPrice}
                    onChange={(e) => setNewPlanPrice(e.target.value)}
                    placeholder="Precio (Ej: RD$ 2,500)"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white font-mono-num"
                  />
                  <input
                    type="text"
                    value={newPlanDims}
                    onChange={(e) => setNewPlanDims(e.target.value)}
                    placeholder="Ubicación / formato"
                    className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                </div>
                <input
                  type="text"
                  value={newPlanAudience}
                  onChange={(e) => setNewPlanAudience(e.target.value)}
                  placeholder="Público recomendado (Ej: Para colmados y farmacias del sector)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />
                <textarea
                  rows={3}
                  value={newPlanFeatures}
                  onChange={(e) => setNewPlanFeatures(e.target.value)}
                  placeholder="Beneficios incluidos (uno por línea)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Guardar Plan
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {snapshot.adPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display text-xl font-bold text-white">
                          {plan.name}
                        </h4>
                        <p className="font-mono-num text-lg font-bold text-[#FF6B00]">
                          {plan.priceLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSnapshot({
                            ...snapshot,
                            adPlans: snapshot.adPlans.filter((p) => p.id !== plan.id),
                          })
                        }
                        className="p-1.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                        aria-label="Eliminar plan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-400">{plan.audience}</p>
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={plan.active}
                        onChange={(e) =>
                          onUpdateSnapshot({
                            ...snapshot,
                            adPlans: snapshot.adPlans.map((p) =>
                              p.id === plan.id ? { ...p, active: e.target.checked } : p
                            ),
                          })
                        }
                        className="accent-[#FF6B00]"
                      />
                      Visible en "Anúnciate Aquí"
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: GALERÍA & VIDEOS */}
          {activeTab === 'galeria' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Photos */}
              <div className="space-y-4">
                <form
                  onSubmit={handleAddPhoto}
                  className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-3"
                >
                  <h3 className="font-display text-2xl font-bold text-white">
                    Subir Fotografía a Galería
                  </h3>
                  <input
                    type="text"
                    value={newPhotoTitle}
                    onChange={(e) => setNewPhotoTitle(e.target.value)}
                    placeholder="Pie de foto o descripción"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <select
                    value={newPhotoCat}
                    onChange={(e) => setNewPhotoCat(e.target.value as GalleryCategory)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  >
                    <option value="deporte">Deporte</option>
                    <option value="comunidad">Comunidad</option>
                    <option value="medios">Medios</option>
                    <option value="mas">Más Fotos</option>
                  </select>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer">
                      <Upload className="w-4 h-4" />
                      Subir archivo (PC)
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadCompressedImage(e.target.files?.[0], (url) =>
                            setNewPhotoUrl(url)
                          )
                        }
                      />
                    </label>
                    <input
                      type="text"
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      placeholder="O pega enlace de imagen"
                      className="flex-1 px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-sm font-semibold cursor-pointer"
                  >
                    Publicar Foto
                  </button>
                </form>

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {snapshot.gallery.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                          <ResilientImage
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-400 capitalize">{item.category}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSnapshot(
                            {
                              ...snapshot,
                              gallery: snapshot.gallery.filter((g) => g.id !== item.id),
                            },
                            'Foto eliminada.'
                          )
                        }
                        className="p-2 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 cursor-pointer shrink-0"
                        aria-label="Eliminar foto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Videos */}
              <div className="space-y-4">
                <form
                  onSubmit={handleAddVideo}
                  className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-3"
                >
                  <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <Film className="w-5 h-5 text-[#00d1ff]" />
                    Agregar Video de YouTube
                  </h3>
                  <input
                    type="text"
                    required
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="Enlace o ID de YouTube (Ej: im1IIWbTuWw)"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <input
                    type="text"
                    required
                    value={newVideoTitle}
                    onChange={(e) => setNewVideoTitle(e.target.value)}
                    placeholder="Título del video"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <input
                    type="text"
                    value={newVideoDesc}
                    onChange={(e) => setNewVideoDesc(e.target.value)}
                    placeholder="Descripción breve"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#0284c7] hover:bg-[#0ea5e9] text-white text-sm font-semibold cursor-pointer"
                  >
                    Guardar Video
                  </button>
                </form>

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {snapshot.videos.map((v) => (
                    <div
                      key={v.id}
                      className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{v.title}</p>
                        <p className="text-xs text-slate-400 font-mono-num">
                          YouTube ID: {v.youtubeId}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSnapshot(
                            {
                              ...snapshot,
                              videos: snapshot.videos.filter((vid) => vid.id !== v.id),
                            },
                            'Video eliminado.'
                          )
                        }
                        className="p-2 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 cursor-pointer shrink-0"
                        aria-label="Eliminar video"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: BLOG NOTICIAS (Directly modeled on user's screenshot!) */}
          {activeTab === 'noticias' && (
            <div className="space-y-5">
              {/* Top Blog Callout Box */}
              <div className="bg-gradient-to-r from-[#130d24] via-[#0e1538] to-[#0c1434] border border-[#2d2c5e] rounded-2xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-400 font-display text-xl font-extrabold">
                    <BookOpen className="w-5 h-5" />
                    BLOG DE NOTICIAS DIARIAS &amp; JORNADAS
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    Cuando publicas una noticia y compartes su enlace <code className="text-amber-300">/noticia/slug</code>, los visitantes entran directo a la noticia completa dentro de tu página.
                  </p>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-300 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={snapshot.config.blogInvisibleMode}
                      onChange={(e) =>
                        onUpdateSnapshot({
                          ...snapshot,
                          config: {
                            ...snapshot.config,
                            blogInvisibleMode: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#FF6B00]"
                    />
                    Modo Blog Invisible (ocultar de la portada principal y abrir solo por enlace directo)
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveAndSync}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Publicar / Guardar
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateTodayNews}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:opacity-95 text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Nueva Noticia de Hoy
                  </button>
                </div>
              </div>

              {/* Permanent Blog URL Bar */}
              <div className="bg-[#0d1435] border border-[#293569] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-amber-400">
                    ENLACE PERMANENTE DEL BLOG PARA TUS REDES SOCIALES (FACEBOOK / TIKTOK / WHATSAPP / INSTAGRAM)
                  </p>
                  <p className="font-mono-num text-sm text-white mt-0.5 break-all">
                    {`${window.location.origin}/noticias`}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Este enlace abre la noticia más reciente + archivo completo dentro de tu web.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(`${window.location.origin}/noticias`, 'Enlace del Blog')
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm shrink-0 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  Copiar Enlace del Blog
                </button>
              </div>

              {/* Search + Count */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={newsSearch}
                    onChange={(e) => setNewsSearch(e.target.value)}
                    placeholder="Buscar noticias por título, categoría o fecha..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050817] border border-[#243266] text-sm text-white"
                  />
                </div>
                <span className="text-xs font-mono-num text-slate-300">
                  Total: <strong>{snapshot.news.length}</strong> · Publicadas:{' '}
                  <strong className="text-emerald-400">{publishedNewsCount}</strong>
                </span>
              </div>

              {/* Article Editor List */}
              <div className="space-y-4">
                {filteredNews.map((post) => {
                  const fullUrl = `${window.location.origin}/noticia/${post.slug}`;
                  return (
                    <div
                      key={post.id}
                      className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-4"
                    >
                      {/* Top Action Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateNewsPost(post.id, {
                                status: post.status === 'published' ? 'draft' : 'published',
                              })
                            }
                            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                              post.status === 'published'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-slate-700/40 text-slate-300 border border-slate-600'
                            }`}
                          >
                            {post.status === 'published' ? 'PUBLICADA' : 'BORRADOR'}
                          </button>

                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={post.breaking}
                              onChange={(e) =>
                                updateNewsPost(post.id, { breaking: e.target.checked })
                              }
                              className="accent-rose-500"
                            />
                            Última Hora
                          </label>

                          <span className="text-xs font-mono-num text-slate-400">
                            {post.views.toLocaleString('es-DO')} vistas
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateNewsPost(post.id, {
                                featuredInCarousel: !post.featuredInCarousel,
                              })
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                              post.featuredInCarousel
                                ? 'bg-[#0284c7] text-white'
                                : 'bg-[#131d47] text-slate-200 hover:bg-[#1b285c]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {post.featuredInCarousel ? 'En Destacados' : 'Destacar en Portada'}
                          </button>
                          <button
                            type="button"
                            onClick={() => copyText(fullUrl, 'Enlace de noticia')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131d47] hover:bg-[#1b285c] text-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Enlace
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                `${post.breaking ? '🚨 ÚLTIMA HORA: ' : ''}${post.title}\n\n${post.summary}\n\nLee la noticia completa aquí:\n${fullUrl}`,
                                'Post para redes sociales'
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            Post Redes
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateSnapshot(snapshot, 'Noticia guardada.');
                              onClose();
                              onNavigateNews(post.slug);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/45 text-emerald-300 text-xs font-semibold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Guardar y Ver
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSnapshot(
                                {
                                  ...snapshot,
                                  news: snapshot.news.filter((n) => n.id !== post.id),
                                },
                                'Noticia eliminada.'
                              )
                            }
                            className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                            aria-label="Eliminar noticia"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Fields */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <label className="text-xs text-slate-300 block">
                          Titular de la Noticia
                          <input
                            type="text"
                            value={post.title}
                            onChange={(e) =>
                              updateNewsPost(post.id, {
                                title: e.target.value,
                                slug: slugify(e.target.value),
                              })
                            }
                            className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                          />
                        </label>
                        <label className="text-xs text-slate-300 block">
                          Enlace URL (/noticia/...)
                          <input
                            type="text"
                            value={post.slug}
                            onChange={(e) =>
                              updateNewsPost(post.id, { slug: slugify(e.target.value) })
                            }
                            className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white font-mono-num"
                          />
                        </label>
                        <label className="text-xs text-slate-300 block">
                          Categoría
                          <input
                            type="text"
                            value={post.category}
                            onChange={(e) =>
                              updateNewsPost(post.id, { category: e.target.value })
                            }
                            className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                          />
                        </label>
                        <label className="text-xs text-slate-300 block">
                          Tipografía de la Noticia
                          <select
                            value={post.fontPreset || ''}
                            onChange={(e) =>
                              updateNewsPost(post.id, {
                                fontPreset: (e.target.value as FontPreset) || undefined,
                              })
                            }
                            className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                          >
                            <option value="">Usar tipografía del portal</option>
                            {Object.values(FONT_PRESETS).map((preset) => (
                              <option key={preset.id} value={preset.id}>
                                {preset.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <label className="text-xs text-slate-300 block">
                          Imagen de portada (URL o subir desde PC)
                          <div className="mt-1 flex gap-2">
                            <input
                              type="text"
                              value={post.imageUrl}
                              onChange={(e) =>
                                updateNewsPost(post.id, { imageUrl: e.target.value })
                              }
                              className="flex-1 px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                            />
                            <label className="inline-flex items-center px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer shrink-0">
                              <Upload className="w-3.5 h-3.5" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleUploadCompressedImage(e.target.files?.[0], (url) =>
                                    updateNewsPost(post.id, { imageUrl: url })
                                  )
                                }
                              />
                            </label>
                          </div>
                        </label>
                        <label className="text-xs text-slate-300 block">
                          Enlace de video opcional (YouTube / Facebook)
                          <input
                            type="text"
                            value={post.videoUrl || ''}
                            onChange={(e) =>
                              updateNewsPost(post.id, { videoUrl: e.target.value })
                            }
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                          />
                        </label>
                      </div>

                      <label className="text-xs text-slate-300 block">
                        Resumen / Bajada
                        <input
                          type="text"
                          value={post.summary}
                          onChange={(e) =>
                            updateNewsPost(post.id, { summary: e.target.value })
                          }
                          className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                        />
                      </label>

                      <label className="text-xs text-slate-300 block">
                        Cuerpo de la Noticia
                        <textarea
                          rows={3}
                          value={post.content}
                          onChange={(e) =>
                            updateNewsPost(post.id, { content: e.target.value })
                          }
                          className="mt-1 w-full px-3 py-2 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 7: MENSAJES & NUBE */}
          {activeTab === 'mensajes' && (
            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
              {/* Messages Inbox */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Solicitudes y Anunciantes ({filteredMessages.length})
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap bg-[#050817] p-1 rounded-lg border border-[#1f2c61]">
                      {(
                        ['todos', 'comunitario', 'donacion', 'voluntariado', 'publicidad'] as const
                      ).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setMessageFilter(f)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold capitalize cursor-pointer ${
                            messageFilter === f
                              ? 'bg-[#FF6B00] text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={exportMessagesCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                  </div>
                </div>

                {filteredMessages.length === 0 ? (
                  <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-8 text-center">
                    <p className="text-sm text-slate-400">
                      No hay mensajes en esta bandeja todavía.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                    {filteredMessages.map((m) => (
                      <div
                        key={m.id}
                        className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={`font-bold ${
                              m.tipo === 'publicidad'
                                ? 'text-amber-400'
                                : m.tipo === 'donacion'
                                  ? 'text-emerald-400'
                                  : m.tipo === 'voluntariado'
                                    ? 'text-violet-300'
                                    : 'text-[#00d1ff]'
                            }`}
                          >
                            {m.tipo.toUpperCase()} · {m.sector}
                          </span>
                          <span className="font-mono-num text-slate-400">{m.fecha}</span>
                        </div>
                        <h4 className="font-bold text-white text-sm">
                          {m.nombre} — <span className="text-slate-300 font-normal">{m.motivo}</span>
                        </h4>
                        <p className="text-xs text-slate-300">{m.mensaje}</p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <a
                            href={`https://wa.me/${(m.telefono || snapshot.config.whatsappNumber).replace(/\D/g, '')}?text=${encodeURIComponent(
                              `Hola ${m.nombre}, te escribimos de Fundación FUCDECPASA respecto a: ${m.motivo}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                          >
                            Responder WhatsApp
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          {!m.leido && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSnapshot({
                                  ...snapshot,
                                  messages: snapshot.messages.map((item) =>
                                    item.id === m.id ? { ...item, leido: true } : item
                                  ),
                                })
                              }
                              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                            >
                              Marcar leído
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSnapshot({
                                ...snapshot,
                                messages: snapshot.messages.filter((item) => item.id !== m.id),
                              })
                            }
                            className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                            aria-label="Eliminar mensaje"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Backup & Cloudflare / Supabase Guide */}
              <div className="space-y-4">
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-[#00d1ff]" />
                    Respaldo Total &amp; Cloudflare Pages
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    El proyecto incluye <code className="text-amber-300">public/_redirects</code> para rutas <code className="text-amber-300">/noticias</code> y <code className="text-amber-300">/noticia/:slug</code> en Cloudflare Pages, además de la función <code className="text-amber-300">functions/api/visits.ts</code> para contador global con Cloudflare KV (<code className="text-amber-300">FUCDEC_KV</code>).
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        downloadJson(
                          snapshot,
                          `respaldo-fucdecpasa-${new Date().toISOString().slice(0, 10)}.json`
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Descargar Respaldo JSON
                    </button>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer">
                      <Upload className="w-4 h-4" />
                      Importar JSON
                      <input
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={handleImportBackup}
                      />
                    </label>
                  </div>
                </div>

                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-2xl p-5 space-y-2">
                  <h4 className="font-display text-xl font-bold text-white">
                    Comando de compilación Cloudflare Pages
                  </h4>
                  <p className="text-xs text-slate-400">
                    Al conectar tu repositorio en Cloudflare Pages usa estos valores:
                  </p>
                  <div className="bg-[#050817] border border-[#222f62] rounded-lg p-3 text-xs font-mono-num text-slate-200 space-y-1">
                    <div>Build command: <span className="text-amber-300">npm run build</span></div>
                    <div>Build output directory: <span className="text-emerald-300">dist</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Footer Bar (matching screenshot) */}
        <div className="px-5 py-3 bg-[#060919] border-t border-[#1c2652] flex flex-wrap items-center justify-between gap-3">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-300 font-semibold">
                ¿Restaurar todos los datos iniciales de fábrica?
              </span>
              <button
                type="button"
                onClick={() => {
                  onUpdateSnapshot(
                    structuredClone(DEFAULT_CMS_SNAPSHOT),
                    'Portal restablecido a los valores de fábrica.'
                  );
                  setConfirmReset(false);
                }}
                className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                Sí, restaurar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0e1535] hover:bg-[#16204e] border border-[#233168] text-xs font-semibold text-slate-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restablecer Portal de Fábrica
            </button>
          )}

          <span className="text-xs text-slate-500 font-medium">
            Fundación FUCDECPASA · CMS Administrativo
          </span>
        </div>
      </div>
    </div>
  );
};
