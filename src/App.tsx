import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowUp,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Play,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { AdminPanel, AdminTabId } from './components/AdminPanel';
import { NewsReaderPage } from './components/NewsView';
import { NgoAidModal } from './components/NgoAidModal';
import { ResilientImage } from './components/ResilientImage';
import {
  AnalyticsState,
  CmsSnapshot,
  ContactMessage,
  GalleryCategory,
  NewsPost,
  VideoItem,
} from './types';
import {
  createInitialAnalytics,
  FONT_PRESETS,
} from './data/defaults';
import {
  loadCmsFromSupabase,
  subscribeToCmsChanges,
  syncCmsToSupabase,
} from './utils/storage';
 
function parseRouteFromPath(pathname: string): RouteState {
  if (pathname === '/noticias' || pathname === '/noticias/') {
    return { view: 'news-archive' };
  }
  if (pathname.startsWith('/noticia/')) {
    const slug = pathname.replace('/noticia/', '').replace(/\/+$/, '');
    if (slug) return { view: 'news-article', slug };
  }
  return { view: 'home' };
}

export default function App() {
  const [snapshot, setSnapshot] = useState<CmsSnapshot>(() => loadCmsSnapshot());
  const [analytics, setAnalytics] = useState<AnalyticsState>(() => loadAnalytics());
  const [route, setRoute] = useState<RouteState>(() =>
    parseRouteFromPath(window.location.pathname)
  );

  // Real active tabs / sessions counter via BroadcastChannel
  const [activeUsersCount, setActiveUsersCount] = useState<number>(1);
  const tabIdRef = useRef<string>(`tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);

  // Auth & Modals
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTabId>('visitas');
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(
    () => sessionStorage.getItem(AUTH_SESSION_KEY) === '1'
  );

  const [ngoModalOpen, setNgoModalOpen] = useState(false);
  const [ngoModalMode, setNgoModalMode] = useState<'donacion' | 'voluntariado'>('donacion');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Gallery, Lightbox, Video Player
  const [galleryFilter, setGalleryFilter] = useState<'todo' | GalleryCategory>('todo');
  const [lightboxItem, setLightboxItem] = useState<{ src: string; caption: string } | null>(
    null
  );
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  // Contact form
  const [contactNombre, setContactNombre] = useState('');
  const [contactSector, setContactSector] = useState('');
  const [contactTelefono, setContactTelefono] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMotivo, setContactMotivo] = useState('Tengo una solicitud comunitaria');
  const [contactMensaje, setContactMensaje] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  // Toast notification
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'error' | 'info' } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string, tone: 'ok' | 'error' | 'info' = 'ok') => {
    setToast({ msg, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const fontClasses = useMemo(() => {
    const preset = snapshot.config.fontPreset || 'barlow';
    const presetMeta = FONT_PRESETS[preset] || FONT_PRESETS.barlow;
    const heading = snapshot.config.headingFont || presetMeta.headingId;
    const body = snapshot.config.bodyFont || presetMeta.bodyId;
    const card = snapshot.config.cardFont || presetMeta.cardId;
    const scale = snapshot.config.fontScale || 'normal';
    const weight = snapshot.config.fontWeightMode || 'bold';
    const cardStyle = snapshot.config.cardStyle || 'rounded';
    return [
      `font-preset-${preset}`,
      `heading-font-${heading}`,
      `body-font-${body}`,
      `card-font-${card}`,
      `font-scale-${scale}`,
      `font-weight-${weight}`,
      `card-style-${cardStyle}`,
      'font-preset-scope',
    ].join(' ');
  }, [
    snapshot.config.fontPreset,
    snapshot.config.headingFont,
    snapshot.config.bodyFont,
    snapshot.config.cardFont,
    snapshot.config.fontScale,
    snapshot.config.fontWeightMode,
    snapshot.config.cardStyle,
  ]);

  useEffect(() => {
    const html = document.documentElement;
    const toRemove = Array.from(html.classList).filter(
      (c) =>
        c.startsWith('font-preset-') ||
        c.startsWith('heading-font-') ||
        c.startsWith('body-font-') ||
        c.startsWith('card-font-') ||
        c.startsWith('font-scale-') ||
        c.startsWith('font-weight-') ||
        c.startsWith('card-style-')
    );
    if (toRemove.length) html.classList.remove(...toRemove);
    html.classList.add(...fontClasses.split(' '));
    document.title = `${snapshot.config.brandTitle} · ${snapshot.config.brandSubtitle}`;
  }, [fontClasses, snapshot.config.brandTitle, snapshot.config.brandSubtitle]);

  // Listen to browser back/forward
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRouteFromPath(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Record real visit once on mount
  useEffect(() => {
    let active = true;
    recordVisitOnce(loadAnalytics(), snapshot.config.visitorBaseOffset).then((updated) => {
      if (active) setAnalytics(updated);
    });
    return () => {
      active = false;
    };
  }, [snapshot.config.visitorBaseOffset]);

  // Real active tabs presence using BroadcastChannel (no fake random jitter)
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('fucdecpasa_presence');
    const peers = new Map<string, number>();

    const broadcast = () => {
      channel.postMessage({ type: 'ping', id: tabIdRef.current, ts: Date.now() });
    };

    const cleanupAndCount = () => {
      const now = Date.now();
      for (const [id, ts] of peers.entries()) {
        if (now - ts > 10000) peers.delete(id);
      }
      setActiveUsersCount(1 + peers.size);
    };

    channel.onmessage = (ev) => {
      const data = ev.data as { type?: string; id?: string; ts?: number };
      if (data?.id && data.id !== tabIdRef.current) {
        if (data.type === 'bye') {
          peers.delete(data.id);
        } else {
          peers.set(data.id, data.ts || Date.now());
        }
        cleanupAndCount();
      }
    };

    broadcast();
    const interval = window.setInterval(() => {
      broadcast();
      cleanupAndCount();
    }, 4000);

    const onUnload = () => {
      channel.postMessage({ type: 'bye', id: tabIdRef.current });
    };
    window.addEventListener('beforeunload', onUnload);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('beforeunload', onUnload);
      onUnload();
      channel.close();
    };
  }, []);

  // Track real section views with IntersectionObserver on home view
  useEffect(() => {
    if (route.view !== 'home') return;
    const sectionIds = ['inicio', 'obras', 'ejes', 'galeria', 'videos', 'noticias', 'contacto'];
    const seen = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyViewed: string[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting && !seen.has(entry.target.id)) {
            seen.add(entry.target.id);
            newlyViewed.push(entry.target.id);
          }
        }
        if (newlyViewed.length > 0) {
          setAnalytics((prev) => {
            const nextViews = { ...prev.sectionViews };
            for (const id of newlyViewed) {
              nextViews[id] = (nextViews[id] || 0) + 1;
            }
            const next = { ...prev, sectionViews: nextViews };
            saveAnalytics(next);
            return next;
          });
        }
      },
      { threshold: 0.25 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [route.view, snapshot.config.blogInvisibleMode]);

  // Increment article views when viewing /noticia/:slug
  useEffect(() => {
    if (route.view !== 'news-article') return;
    const targetSlug = route.slug;
    setSnapshot((prev) => {
      const exists = prev.news.some((n) => n.slug === targetSlug);
      if (!exists) return prev;
      const next: CmsSnapshot = {
        ...prev,
        news: prev.news.map((n) =>
          n.slug === targetSlug ? { ...n, views: n.views + 1 } : n
        ),
      };
      saveCmsSnapshot(next);
      return next;
    });
  }, [route]);
useEffect(() => {
    let active = true;

    void loadCmsFromSupabase().then((remote) => {
      if (!active || !remote) return;
      saveCmsSnapshot(remote);
      setSnapshot(remote);
    });

    const unsubscribe = subscribeToCmsChanges((remote) => {
      if (!active) return;
      setSnapshot(remote);
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  const handleUpdateSnapshot = useCallback(
  (next: CmsSnapshot, toastMsg?: string) => {
    setSnapshot(next);
    const res = saveCmsSnapshot(next);
    if (!res.ok) {
      notify(res.error || 'No se pudo guardar localmente.', 'error');
    } else if (toastMsg) {
      notify(toastMsg, 'ok');
    }
    void syncCmsToSupabase(next);
  },
  [notify]
);

  const trackWhatsappClick = useCallback(() => {
    setAnalytics((prev) => {
      const next = { ...prev, whatsappClicks: prev.whatsappClicks + 1 };
      saveAnalytics(next);
      return next;
    });
  }, []);

  const trackPhoneClick = useCallback(() => {
    setAnalytics((prev) => {
      const next = { ...prev, phoneClicks: prev.phoneClicks + 1 };
      saveAnalytics(next);
      return next;
    });
  }, []);

  const handleOpenAdmin = useCallback((tab: AdminTabId = 'visitas') => {
    setAdminTab(tab);
    setAdminOpen(true);
  }, []);

  const handleAuthenticate = useCallback(
    (entered: string) => {
      const expected = snapshot.config.adminPassword || '20262026';
      if (entered.trim() === expected) {
        setIsAdminAuth(true);
        sessionStorage.setItem(AUTH_SESSION_KEY, '1');
        notify('Acceso concedido al Panel de Control.', 'ok');
        return true;
      }
      return false;
    },
    [snapshot.config.adminPassword, notify]
  );

  const handleLogoutAdmin = useCallback(() => {
    setIsAdminAuth(false);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    setAdminOpen(false);
    notify('Sesión administrativa cerrada.', 'info');
  }, [notify]);

  const handleNewInquiry = useCallback(
    async (msgInput: Omit<ContactMessage, 'id' | 'fecha' | 'leido'>) => {
      const entry: ContactMessage = {
        ...msgInput,
        id: `msg-${Date.now()}`,
        fecha: new Date().toLocaleString('es-DO'),
        leido: false,
      };
      setSnapshot((prev) => {
        const next: CmsSnapshot = {
          ...prev,
          messages: [entry, ...prev.messages],
        };
        saveCmsSnapshot(next);
        return next;
      });
      await pushMessageToSupabase(entry);
      try {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      } catch {
        // Ignore confetti failures
      }
      notify('Solicitud enviada exitosamente a Fundación FUCDECPASA.', 'ok');
    },
    [notify]
  );

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactNombre.trim() || !contactEmail.trim() || !contactMensaje.trim()) return;
    setContactSubmitting(true);
    await handleNewInquiry({
      nombre: contactNombre.trim(),
      sector: contactSector.trim() || 'Santo Domingo',
      telefono: contactTelefono.trim(),
      email: contactEmail.trim(),
      motivo: contactMotivo,
      mensaje: contactMensaje.trim(),
      tipo: 'comunitario',
    });
    setContactSubmitting(false);
    setContactSent(true);
    setContactNombre('');
    setContactSector('');
    setContactTelefono('');
    setContactEmail('');
    setContactMensaje('');
  };

  const handleSharePage = useCallback(
    (customPost?: NewsPost) => {
      const base = getPublicBaseUrl(snapshot.config.publicDomainUrl);
      const shareUrl = customPost
        ? `${base}/noticia/${customPost.slug}`
        : snapshot.config.publicDomainUrl
          ? `${base}${window.location.pathname}`
          : window.location.href;
      const shareTitle = customPost
        ? customPost.title
        : `${snapshot.config.brandTitle} · ${snapshot.config.brandSubtitle}`;
      if (navigator.share) {
        navigator.share({ title: shareTitle, url: shareUrl }).catch(() => {
          navigator.clipboard.writeText(shareUrl);
          notify('Enlace copiado al portapapeles.', 'ok');
        });
      } else {
        navigator.clipboard.writeText(shareUrl);
        notify('Enlace copiado al portapapeles.', 'ok');
      }
    },
    [
      snapshot.config.brandTitle,
      snapshot.config.brandSubtitle,
      snapshot.config.publicDomainUrl,
      notify,
    ]
  );

  const filteredGallery = useMemo(
    () =>
      snapshot.gallery.filter(
        (item) => galleryFilter === 'todo' || item.category === galleryFilter
      ),
    [snapshot.gallery, galleryFilter]
  );

  const publishedNews = useMemo(
    () => snapshot.news.filter((n) => n.status === 'published'),
    [snapshot.news]
  );

  const whatsappHref = `https://wa.me/${snapshot.config.whatsappNumber}?text=${encodeURIComponent(
    'Hola FUCDECPASA, deseo comunicarme con la Fundación.'
  )}`;
  const telHref = `tel:+${snapshot.config.whatsappNumber}`;

  // --- Shared Modals & Toast ---
  const renderOverlays = () => (
    <>
      <AdminPanel
        isOpen={adminOpen}
        isAuthenticated={isAdminAuth}
        initialTab={adminTab}
        snapshot={snapshot}
        analytics={analytics}
        activeUsersCount={activeUsersCount}
        onAuthenticate={handleAuthenticate}
        onLogout={handleLogoutAdmin}
        onClose={() => setAdminOpen(false)}
        onUpdateSnapshot={handleUpdateSnapshot}
        onResetAnalytics={() => {
          const fresh = createInitialAnalytics();
          setAnalytics(fresh);
          saveAnalytics(fresh);
        }}
        onNavigateNews={(slug) =>
          navigateTo(slug ? `/noticia/${slug}` : '/noticias')
        }
        onNotify={notify}
      />

      <NgoAidModal
        isOpen={ngoModalOpen}
        initialMode={ngoModalMode}
        onClose={() => setNgoModalOpen(false)}
        whatsappNumber={snapshot.config.whatsappNumber}
        phoneDisplay={snapshot.config.phoneDisplay}
        onSubmitInquiry={handleNewInquiry}
      />

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxItem(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[#FF6B00] text-white flex items-center justify-center cursor-pointer"
            aria-label="Cerrar imagen"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-5xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxItem.src}
              alt={lightboxItem.caption}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-auto rounded-xl object-contain"
            />
            <p className="text-base font-semibold text-white text-center">
              {lightboxItem.caption}
            </p>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="bg-[#090e26] border border-[#243266] rounded-2xl w-full max-w-4xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#1c2652]">
              <h3 className="font-display text-2xl font-bold text-white truncate pr-4">
                {activeVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="w-9 h-9 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer"
                aria-label="Cerrar video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-[60] sm:max-w-sm px-4 py-3 rounded-xl border shadow-xl flex items-center gap-3 text-sm font-semibold ${
            toast.tone === 'error'
              ? 'bg-rose-950 border-rose-700 text-rose-100'
              : toast.tone === 'info'
                ? 'bg-[#0e1638] border-[#293a7a] text-slate-100'
                : 'bg-emerald-950 border-emerald-700 text-emerald-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}
    </>
  );

  // --- Dedicated News Reader View (/noticias or /noticia/:slug) ---
  if (route.view === 'news-archive' || route.view === 'news-article') {
    return (
      <div className={fontClasses}>
        <NewsReaderPage
          posts={snapshot.news}
          activeSlug={route.view === 'news-article' ? route.slug : null}
          onNavigateHome={() => navigateTo('/')}
          onSelectSlug={(slug) => navigateTo(`/noticia/${slug}`)}
          onSharePost={(post) => handleSharePage(post)}
          onOpenNgoAid={() => {
            setNgoModalMode('donacion');
            setNgoModalOpen(true);
          }}
        />
        {renderOverlays()}
      </div>
    );
  }

  // --- Main Portal View ---
  return (
    <div className={`min-h-screen bg-[#050716] text-slate-100 ${fontClasses}`}>
      {/* 3-Zone Top Bar Contract + Mobile Drawer */}
      <header className="sticky top-0 z-40 bg-[#050716]/95 backdrop-blur-md border-b border-[#1c254d]">
        <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
          <a
            href="#inicio"
            onClick={() => setMobileMenuOpen(false)}
            className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {snapshot.config.brandTitle}
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <a
              href="#obras"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Obras
            </a>
            <a
              href="#ayuda"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Ayuda ONG
            </a>
            <a
              href="#galeria"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Galería
            </a>
            <button
              type="button"
              onClick={() => navigateTo('/noticias')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Noticias
            </button>
            <a
              href="#contacto"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Contacto
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenAdmin('visitas')}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Acceso Admin</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Menú móvil"
            className="md:hidden border-t border-[#1c254d] bg-[#070b21] px-3.5 py-3 grid grid-cols-2 gap-2 text-sm font-semibold text-slate-200"
          >
            <a
              href="#obras"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0d1435] border border-[#1d2858] hover:border-[#FF6B00]"
            >
              Obras Sociales
            </a>
            <a
              href="#ayuda"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0d1435] border border-[#1d2858] hover:border-[#FF6B00]"
            >
              Ayuda ONG
            </a>
            <a
              href="#galeria"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0d1435] border border-[#1d2858] hover:border-[#FF6B00]"
            >
              Galería
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigateTo('/noticias');
              }}
              className="text-left px-3.5 py-2.5 rounded-lg bg-[#0d1435] border border-[#1d2858] hover:border-[#FF6B00] cursor-pointer"
            >
              Noticias
            </button>
            <a
              href="#contacto"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3.5 py-2.5 rounded-lg bg-[#0d1435] border border-[#1d2858] hover:border-[#FF6B00]"
            >
              Contacto
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setNgoModalMode('donacion');
                setNgoModalOpen(true);
              }}
              className="text-left px-3.5 py-2.5 rounded-lg bg-[#FF6B00] text-white cursor-pointer"
            >
              Donar / Voluntario
            </button>
          </nav>
        )}
      </header>

      {/* Live Community & Sponsor Marquee */}
      <div className="bg-gradient-to-r from-[#ff6b00] via-[#ff3b5c] to-[#7c3aed] border-b border-white/15 overflow-hidden flex items-center">
        <span className="bg-[#050716] text-amber-300 font-display font-black text-xs sm:text-sm px-4 py-2 shrink-0 z-10 tracking-wider">
          EN DIRECTO
        </span>
        <div className="overflow-hidden flex-1">
          <div className="animate-marquee py-1.5 font-display font-bold text-sm sm:text-base text-white">
            {[...snapshot.config.tickerItems, ...snapshot.config.tickerItems].map(
              (item, idx) => (
                <span key={idx} className="px-6 whitespace-nowrap">
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main id="inicio">
        {/* Hero Split Section */}
        <section className="border-b border-[#19224a] py-8 sm:py-12 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 sm:gap-8 lg:gap-12 items-stretch">
            <div className="flex flex-col justify-center space-y-4 sm:space-y-6">
              <div>
                <p className="text-[11px] sm:text-sm font-semibold text-[#00d1ff] mb-2">
                  ONG · Ayuda Social &amp; Movimiento Político · {snapshot.config.bannerSmall}
                </p>
                <h1 className="font-display text-[2.45rem] sm:text-5xl md:text-6xl lg:text-[4.25rem] font-black text-white leading-[0.96] text-balance">
                  {snapshot.config.heroTitle1}{' '}
                  <span className="text-[#FF6B00]">{snapshot.config.heroTitle2}</span>
                </h1>
              </div>

              <p className="text-[15px] sm:text-lg text-slate-300 max-w-[60ch] leading-relaxed">
                {snapshot.config.heroLead}
              </p>

              <p className="font-display text-lg sm:text-2xl font-extrabold text-[#00d1ff]">
                {snapshot.config.heroPunch}
              </p>

              <p className="text-xs sm:text-sm text-slate-400 font-medium">
                Movimiento Perelló Contigo · Ramón Peña (Perelló) · ONG sin fines de lucro · Deporte Juvenil · Jornadas Médicas · Voluntariado
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setNgoModalMode('donacion');
                    setNgoModalOpen(true);
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#ff7d1f] text-white font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4" />
                  Donar o ser Voluntario
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNgoModalMode('voluntariado');
                    setNgoModalOpen(true);
                  }}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#00d1ff]" />
                  Unirme al Movimiento
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsappClick}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => handleSharePage()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  Compartir
                </button>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-[#243266] bg-[#0b1029] aspect-[4/4.1] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[460px]">
              <ResilientImage
                src={snapshot.config.portraitUrl}
                alt="Ramón Peña Perelló · Fundación FUCDECPASA"
                fallbackLabel="Ramón Peña Perelló · Perelló Contigo"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 h-40 sm:h-44 bg-gradient-to-t from-[#050716] via-[#050716]/80 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-[#070b1f]/95 border border-[#FF6B00]/60 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-slate-400 block truncate">
                    Línea Directa Oficial · ONG
                  </span>
                  <a
                    href={telHref}
                    onClick={trackPhoneClick}
                    className="font-mono-num text-lg sm:text-2xl font-bold text-[#FF6B00]"
                  >
                    {snapshot.config.phoneDisplay}
                  </a>
                </div>
                <a
                  href={telHref}
                  onClick={trackPhoneClick}
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Llamar
                </a>
              </div>
            </div>
          </div>

          {/* 4-Column NGO Impact & Real Visitor Counter Strip */}
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 mt-7 sm:mt-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-xl p-3.5 sm:p-5">
                <p className="text-[11px] sm:text-xs text-slate-400">Impacto social directo</p>
                <div className="font-mono-num text-2xl sm:text-3xl font-bold text-white mt-1">
                  1,450+
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 mt-1">
                  Familias asistidas con alimentos y canastillas
                </p>
              </div>

              <div className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-xl p-3.5 sm:p-5">
                <p className="text-[11px] sm:text-xs text-slate-400">Salud y comunidad</p>
                <div className="font-mono-num text-2xl sm:text-3xl font-bold text-[#00d1ff] mt-1">
                  68
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 mt-1">
                  Operativos médicos, fumigación y jornadas en barrios
                </p>
              </div>

              <div className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-xl p-3.5 sm:p-5">
                <p className="text-[11px] sm:text-xs text-slate-400">Deporte y pequeñas ligas</p>
                <div className="font-mono-num text-2xl sm:text-3xl font-bold text-[#FF6B00] mt-1">
                  420+
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 mt-1">
                  Jóvenes equipados con uniformes y torneos
                </p>
              </div>

              {snapshot.config.showPublicVisitorCounter ? (
                <div className="card-surface bg-[#0b1029] border border-[#24356e] rounded-xl p-3.5 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      Visitas
                    </span>
                    <span className="font-mono-num">{activeUsersCount} en línea</span>
                  </div>
                  <div className="font-mono-num text-2xl sm:text-3xl font-bold text-white mt-1">
                    {analytics.totalVisits.toLocaleString('es-DO')}
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-1 font-mono-num">
                    Hoy: {analytics.todayVisits.toLocaleString('es-DO')}
                  </p>
                </div>
              ) : (
                <div className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-xl p-3.5 sm:p-5">
                  <p className="text-[11px] sm:text-xs text-slate-400">Cobertura permanente</p>
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-white mt-1">
                    Santo Domingo D.N.
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-300 mt-1">
                    La Puya · La Agustina · Hoyo del Chulín
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section: Obras Sociales de la ONG */}
        <section id="obras" className="py-10 sm:py-14 lg:py-16 border-t border-[#172047]">
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-7 sm:mb-10">
              <p className="text-xs font-semibold text-[#00d1ff] mb-2">
                Programas Activos de Asistencia
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white text-balance">
                Lo que hace la{' '}
                <span className="text-[#FF6B00]">Fundación FUCDECPASA</span>
              </h2>
              <p className="text-slate-300 mt-2.5 text-sm sm:text-lg">
                Obra social entregada con manos limpias y presencia continua en los sectores más vulnerables de la capital.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {[
                {
                  num: '01.',
                  title: 'Deporte y juventud',
                  desc: 'Reconocimientos en el play, entrega de copas, pelotas y camisetas para mantener a los jóvenes en cancha y lejos de las calles.',
                },
                {
                  num: '02.',
                  title: 'Jornadas con vecinos',
                  desc: 'Encuentros directos en juntas de vecinos en La Puya de Arroyo Hondo, La Agustina y el Hoyo del Chulín.',
                },
                {
                  num: '03.',
                  title: 'Madres y familias',
                  desc: 'Actividades tradicionales en el Club Payero con canastillas para embarazadas, raciones de alimentos y útiles escolares.',
                },
                {
                  num: '04.',
                  title: 'Alimentación y salud',
                  desc: 'Operativos médicos preventivos, entrega de medicamentos gratuitos, fumigación y jornadas nutricionales.',
                },
                {
                  num: '05.',
                  title: 'Suministros de emergencia',
                  desc: 'Asistencia rápida con colchones, alimentos y artículos de primera necesidad ante emergencias familiares.',
                },
                {
                  num: '06.',
                  title: 'Mejoras barriales',
                  desc: 'Acompañamiento comunitario en limpieza de cañadas, iluminación, bacheo de callejones y recuperación de espacios.',
                },
              ].map((obra) => (
                <div
                  key={obra.num}
                  className="card-surface bg-[#0b1029] border border-[#1d2754] hover:border-[#FF6B00]/60 rounded-2xl p-5 sm:p-6 transition-colors"
                >
                  <p className="font-mono-num text-xs font-bold text-[#FF6B00] mb-1.5 sm:mb-2">
                    {obra.num}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mb-2">
                    {obra.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{obra.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section: Cómo Ayudar (ONG Donaciones, Voluntariado & Movimiento) */}
        <section
          id="ayuda"
          className="py-10 sm:py-14 lg:py-16 bg-[#070b21] border-t border-b border-[#1a244f]"
        >
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#FF6B00] mb-2">
                  Movimiento Solidario &amp; ONG FUCDECPASA
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white text-balance">
                  Únete al movimiento de ayuda comunitaria
                </h2>
                <p className="text-slate-300 mt-2.5 text-sm sm:text-base">
                  Cada aporte solidario, donación en especie y mano voluntaria fortalece el movimiento social y político de Ramón Peña (Perelló), convirtiéndose en alimentos, medicinas y deporte para los barrios.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNgoModalMode('donacion');
                  setNgoModalOpen(true);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-sm font-semibold self-start cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                Canalizar Ayuda Ahora
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              <div className="card-surface bg-[#0b112d] border border-[#202c60] rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <HeartHandshake className="w-7 h-7 text-[#FF6B00] mb-3" />
                  <h3 className="font-display text-2xl font-extrabold text-white mb-2">
                    Donaciones y Canastillas
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Apadrina raciones alimenticias, medicamentos o canastillas para madres solteras desde República Dominicana o la diáspora.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNgoModalMode('donacion');
                    setNgoModalOpen(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-sm font-semibold cursor-pointer"
                >
                  Hacer un Aporte
                </button>
              </div>

              <div className="card-surface bg-[#0b112d] border border-[#202c60] rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <Users className="w-7 h-7 text-[#00d1ff] mb-3" />
                  <h3 className="font-display text-2xl font-extrabold text-white mb-2">
                    Voluntariado Comunitario
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Si eres médico, enfermera, entrenador deportivo o líder juvenil, únete a las jornadas semanales en los sectores.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNgoModalMode('voluntariado');
                    setNgoModalOpen(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0284c7] hover:bg-[#0ea5e9] text-white text-sm font-semibold cursor-pointer"
                >
                  Registrarme como Voluntario
                </button>
              </div>

              <div className="card-surface md:col-span-2 lg:col-span-1 bg-[#0b112d] border border-[#202c60] rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <Users className="w-7 h-7 text-amber-400 mb-3" />
                  <h3 className="font-display text-2xl font-extrabold text-white mb-2">
                    Movimiento Perelló Contigo
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Intégrate a los equipos territoriales, juntas de vecinos y acción política comunitaria junto a Ramón Peña (Perelló).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNgoModalMode('voluntariado');
                    setNgoModalOpen(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold cursor-pointer"
                >
                  Sumarme al Movimiento
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Frentes Permanentes */}
        <section id="ejes" className="py-10 sm:py-14 lg:py-16 border-t border-[#172047]">
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-7 sm:mb-10">
              <p className="text-xs font-semibold text-[#00d1ff] mb-2">
                Presencia Territorial
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white">
                Dónde trabaja <span className="text-[#00d1ff]">FUCDECPASA</span>
              </h2>
              <p className="text-slate-300 mt-2 text-sm sm:text-base">
                Cuatro frentes permanentes de acción en Santo Domingo.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[
                {
                  title: 'Deporte',
                  desc: 'Copas, uniformes y torneos para mantener a la juventud con disciplina.',
                  img: 'https://lh3.googleusercontent.com/d/1ex5S5sh0G2n6dVivBG7DzSGTx42dRG76',
                },
                {
                  title: 'Comunidad',
                  desc: 'La Puya de Arroyo Hondo, La Agustina y Hoyo del Chulín activos.',
                  img: 'https://lh3.googleusercontent.com/d/1nAqKLsewcGz93NKQj0ze2VFQ9XEHh8YG',
                },
                {
                  title: 'Obra Social',
                  desc: 'Madres solteras, niños y familias vulnerables respaldadas.',
                  img: 'https://lh3.googleusercontent.com/d/1oUW8Ha5uTI6aITnmIpm3g8yTgJOW2aMj',
                },
                {
                  title: 'Diálogo',
                  desc: 'Espacios en G&S Radio TV y medios para canalizar denuncias.',
                  img: 'https://lh3.googleusercontent.com/d/1qfBMddLXVLWwy4vAa_IA8mSU3240uSWr',
                },
              ].map((frente) => (
                <div
                  key={frente.title}
                  className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-2xl overflow-hidden"
                >
                  <div className="aspect-[16/10] bg-[#060919]">
                    <ResilientImage
                      src={frente.img}
                      alt={frente.title}
                      fallbackLabel={frente.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mb-1">
                      {frente.title}
                    </h3>
                    <p className="text-sm text-slate-300">{frente.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section: Galería de Obras en Acción */}
        <section
          id="galeria"
          className="py-10 sm:py-14 lg:py-16 bg-[#070b21] border-t border-b border-[#1a244f]"
        >
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white">
                  Obras en <span className="text-[#FF6B00]">Acción</span>
                </h2>
                <p className="text-slate-300 mt-1 text-sm sm:text-base">
                  Toca cualquier fotografía para ampliarla. Evidencia real en el terreno.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenAdmin('galeria')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Subir Fotos (Admin)
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-5 sm:mb-7">
              {(
                [
                  { id: 'todo', label: 'Todo' },
                  { id: 'deporte', label: 'Deporte' },
                  { id: 'comunidad', label: 'Comunidad' },
                  { id: 'medios', label: 'Medios' },
                  { id: 'mas', label: 'Más Fotos' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGalleryFilter(tab.id)}
                  className={`px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryFilter === tab.id
                      ? 'bg-[#FF6B00] text-white'
                      : 'bg-[#0e1536] border border-[#222f66] text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredGallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setLightboxItem({ src: item.imageUrl, caption: item.title })
                  }
                  className="group relative aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden border border-[#1f2c61] bg-[#0b1029] text-left cursor-pointer"
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4 pt-10 sm:pt-12 bg-gradient-to-t from-[#050716] via-[#050716]/75 to-transparent">
                    <p className="text-[11px] sm:text-sm font-semibold text-white line-clamp-2 leading-snug">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section: Videos & Medios */}
        <section id="videos" className="py-10 sm:py-14 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 space-y-7 sm:space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white">
                  Medios &amp; Videos <span className="text-[#00d1ff]">Destacados</span>
                </h2>
                <p className="text-slate-300 mt-1 text-sm sm:text-base">
                  Entrevistas y coberturas de FUCDECPASA y Ramón Peña Perelló.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenAdmin('galeria')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Gestionar Videos
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {snapshot.videos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => setActiveVideo(video)}
                  className="group text-left bg-[#0b1029] border border-[#1d2754] hover:border-[#FF6B00]/60 rounded-2xl overflow-hidden transition-colors cursor-pointer"
                >
                  <div className="relative aspect-video bg-black">
                    <ResilientImage
                      src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
                      alt={video.title}
                      fallbackLabel={video.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-[#FF6B00] text-white flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-2xl font-extrabold text-white leading-tight mb-1.5">
                      {video.title}
                    </h3>
                    <p className="text-sm text-slate-300">{video.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </section>

        {/* Section: Blog Noticias (Hidden from homepage if blogInvisibleMode is enabled) */}
        {!snapshot.config.blogInvisibleMode && (
          <section
            id="noticias"
            className="py-10 sm:py-14 lg:py-16 bg-[#070b21] border-t border-b border-[#1a244f]"
          >
            <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
                <div>
                  <p className="text-xs font-semibold text-[#00d1ff] mb-1">
                    Crónicas &amp; Jornadas
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white">
                    Noticias de la <span className="text-[#FF6B00]">Fundación</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('/noticias')}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-white cursor-pointer"
                >
                  Ver archivo completo (/noticias) →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {publishedNews.slice(0, 3).map((post) => (
                  <article
                    key={post.id}
                    onClick={() => navigateTo(`/noticia/${post.slug}`)}
                    className="bg-[#0b1029] border border-[#1d2754] hover:border-[#FF6B00]/60 rounded-2xl overflow-hidden cursor-pointer transition-colors flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-[#060919]">
                      <ResilientImage
                        src={post.imageUrl}
                        alt={post.title}
                        fallbackLabel={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-400 mb-2">
                          {post.breaking && (
                            <span className="text-rose-400 font-bold">Última Hora · </span>
                          )}
                          <span className="text-[#00d1ff] font-medium">{post.category}</span>
                          {' · '}
                          <span>{post.publishedAt}</span>
                        </p>
                        <h3 className="font-display text-2xl font-extrabold text-white leading-tight mb-2">
                          {post.title}
                        </h3>
                        <p className="text-sm text-slate-300 line-clamp-3">
                          {post.summary}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-[#182149]">
                        <span className="font-mono-num">
                          {post.views.toLocaleString('es-DO')} lecturas
                        </span>
                        <span className="text-[#FF6B00] font-semibold">Leer nota →</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Section: Contacto & Solicitud Comunitaria */}
        <section id="contacto" className="py-10 sm:py-14 lg:py-16 border-t border-[#FF6B00]/40 bg-[#040613]">
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-10 items-start">
            <div className="space-y-5 sm:space-y-6">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white">
                  Hablemos con <span className="text-[#FF6B00]">FUCDECPASA</span>
                </h2>
                <p className="text-slate-300 mt-2.5 text-sm sm:text-lg leading-relaxed">
                  ¿Necesitas apoyo comunitario en tu sector, quieres coordinar una jornada médica o deportiva, o deseas integrarte al movimiento político y social Perelló Contigo? Contáctanos hoy mismo.
                </p>
              </div>

              <div className="space-y-3">
                <div className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-xl p-4 flex items-center gap-4">
                  <Phone className="w-5 h-5 text-[#FF6B00] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs text-slate-400 block">Teléfono Oficial</span>
                    <a
                      href={telHref}
                      onClick={trackPhoneClick}
                      className="font-mono-num text-xl font-bold text-white"
                    >
                      {snapshot.config.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-xl p-4 flex items-center gap-4">
                  <MapPin className="w-5 h-5 text-[#00d1ff] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs text-slate-400 block">Zona de Cobertura</span>
                    <span className="text-sm font-semibold text-white">
                      {snapshot.config.coverageZone}
                    </span>
                  </div>
                </div>

                <div className="card-surface bg-[#0b1029] border border-[#1d2754] rounded-xl p-4 flex items-center gap-4">
                  <Mail className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs text-slate-400 block">Correo Institucional</span>
                    <span className="text-sm font-semibold text-white break-all">
                      {snapshot.config.emailContact}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackWhatsappClick}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  Escribir por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setNgoModalMode('voluntariado');
                    setNgoModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#FF6B00]" />
                  Unirme como Voluntario
                </button>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="card-surface bg-[#0b1029] border border-[#1e2956] rounded-2xl p-4 sm:p-6 lg:p-8 space-y-4"
            >
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  Envía tu Solicitud
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Llega directamente a la bandeja de coordinación de la Fundación.
                </p>
              </div>

              {contactSent && (
                <div className="bg-emerald-950/50 border border-emerald-700/60 rounded-xl p-3.5 text-xs text-emerald-200 font-medium">
                  Mensaje enviado correctamente. Nuestro equipo comunitario se pondrá en contacto contigo.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={contactNombre}
                  onChange={(e) => setContactNombre(e.target.value)}
                  placeholder="Tu Nombre Completo"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500"
                />
                <input
                  type="text"
                  required
                  value={contactSector}
                  onChange={(e) => setContactSector(e.target.value)}
                  placeholder="Sector o Barrio (Ej.: La Agustina)"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  value={contactTelefono}
                  onChange={(e) => setContactTelefono(e.target.value)}
                  placeholder="Teléfono / WhatsApp"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="tucorreo@ejemplo.com"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <select
                value={contactMotivo}
                onChange={(e) => setContactMotivo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white"
              >
                <option>Tengo una solicitud comunitaria</option>
                <option>Quiero donar o apoyar a FUCDECPASA</option>
                <option>Apoyo para torneo o club deportivo</option>
                <option>Invitación a una jornada barrial</option>
                <option>Quiero integrarme al Movimiento Perelló Contigo</option>
                <option>Prensa o medios</option>
              </select>

              <textarea
                rows={4}
                required
                value={contactMensaje}
                onChange={(e) => setContactMensaje(e.target.value)}
                placeholder="Cuéntanos con detalles cómo podemos coordinar y ayudar..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500"
              />

              <button
                type="submit"
                disabled={contactSubmitting}
                className="w-full py-3 px-5 rounded-xl bg-[#FF6B00] hover:bg-[#ff7d1f] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {contactSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
              </button>
            </form>
          </div>
        </section>

      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#02030a] border-t border-[#161e42] py-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span>© 2026 Fundación FUCDECPASA · Ramón Peña Perelló</span>
              {snapshot.config.showPublicVisitorCounter && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-slate-300">
                    Visitas: {analytics.totalVisits.toLocaleString('es-DO')}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('/noticias')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Noticias
              </button>
              <button
                type="button"
                onClick={() => {
                  setNgoModalMode('donacion');
                  setNgoModalOpen(true);
                }}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Donar
              </button>
              <button
                type="button"
                onClick={() => handleOpenAdmin('visitas')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Panel Admin
              </button>
              <a
                href="#inicio"
                className="inline-flex items-center gap-1 text-[#FF6B00] hover:underline"
              >
                Subir
                <ArrowUp className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="pt-3 border-t border-[#111838] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              Créditos de Desarrollo y Gestión:{' '}
              <strong className="text-slate-300 font-semibold">MANAGEMENT TECH GEO</strong>
            </span>
            <a
              href="tel:+18493906535"
              className="font-mono-num text-slate-300 hover:text-[#00d1ff] transition-colors"
            >
              Tel. / Soporte: 849-390-6535
            </a>
          </div>
        </div>
      </footer>

      {renderOverlays()}
    </div>
  );
}
