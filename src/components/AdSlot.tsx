import React, { useEffect, useRef } from 'react';
import { ExternalLink, Megaphone } from 'lucide-react';
import { AdCampaign, AdPlacement } from '../types';
import { ResilientImage } from './ResilientImage';

interface AdSlotProps {
  placement: AdPlacement;
  ads: AdCampaign[];
  onImpression: (adId: string) => void;
  onClickAd: (adId: string) => void;
  onOpenAdvertise: (placement?: AdPlacement) => void;
}

const PLACEMENT_LABELS: Record<AdPlacement, string> = {
  header_leaderboard: 'Banner Principal de Portada',
  mid_banner: 'Banner Panorámico Intermedio',
  infeed_card: 'Espacio Patrocinado en Contenido',
  footer_sponsor: 'Patrocinador Oficial de Pie',
};

export const AdSlot: React.FC<AdSlotProps> = ({
  placement,
  ads,
  onImpression,
  onClickAd,
  onOpenAdvertise,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackedRef = useRef<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const matchingAds = ads
    .filter(
      (ad) =>
        ad.active &&
        ad.placement === placement &&
        (!ad.startDate || ad.startDate <= today) &&
        (!ad.endDate || ad.endDate >= today)
    )
    .sort((a, b) => a.priority - b.priority);

  const activeAd = matchingAds[0];

  useEffect(() => {
    if (!activeAd || !containerRef.current) return;
    if (trackedRef.current === activeAd.id) return;

    const el = containerRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          trackedRef.current = activeAd.id;
          onImpression(activeAd.id);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [activeAd, onImpression]);

  if (!activeAd) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-4">
        <div className="bg-[#0b1028] border border-dashed border-[#2b396b] rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Espacio Publicitario Disponible · {PLACEMENT_LABELS[placement]}
            </p>
            <h3 className="font-display text-2xl font-extrabold text-white mt-1">
              Promociona tu negocio ante toda la comunidad de Santo Domingo
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenAdvertise(placement)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Megaphone className="w-4 h-4" />
            Anúnciate aquí
          </button>
        </div>
      </div>
    );
  }

  const isWide = placement === 'header_leaderboard' || placement === 'mid_banner';
  const adFontClass = activeAd.fontPreset
    ? `font-preset-${activeAd.fontPreset} font-preset-scope`
    : '';

  return (
    <div ref={containerRef} className="max-w-[1200px] mx-auto px-4 sm:px-8 py-4">
      <div className={`bg-[#0b112c] border border-[#1e294e] rounded-2xl overflow-hidden ${adFontClass}`}>
        <div
          className={`grid ${
            isWide
              ? 'grid-cols-1 md:grid-cols-[320px_1fr] lg:grid-cols-[380px_1fr]'
              : 'grid-cols-1 sm:grid-cols-[240px_1fr]'
          } items-stretch`}
        >
          <a
            href={activeAd.targetUrl || '#contacto'}
            target={activeAd.targetUrl?.startsWith('http') ? '_blank' : undefined}
            rel={activeAd.targetUrl?.startsWith('http') ? 'noopener noreferrer' : undefined}
            onClick={() => onClickAd(activeAd.id)}
            className="block relative overflow-hidden bg-[#070b1f] min-h-[160px]"
          >
            <ResilientImage
              src={activeAd.imageUrl}
              alt={activeAd.sponsorName}
              fallbackLabel={activeAd.sponsorName}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
          </a>

          <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                <span>
                  Publicidad · <strong className="text-slate-200">{activeAd.sponsorName}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenAdvertise(placement)}
                  className="text-[#00d1ff] hover:underline font-medium cursor-pointer"
                >
                  ¿Quieres anunciarte aquí?
                </button>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight text-balance">
                {activeAd.title}
              </h3>
              <p className="text-sm text-slate-300 mt-2 max-w-[65ch]">
                {activeAd.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={activeAd.targetUrl || '#contacto'}
                target={activeAd.targetUrl?.startsWith('http') ? '_blank' : undefined}
                rel={activeAd.targetUrl?.startsWith('http') ? 'noopener noreferrer' : undefined}
                onClick={() => onClickAd(activeAd.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                {activeAd.ctaText || 'Más información'}
                <ExternalLink className="w-4 h-4" />
              </a>
              <span className="text-xs text-slate-400 font-mono-num">
                Patrocinador verificado
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
