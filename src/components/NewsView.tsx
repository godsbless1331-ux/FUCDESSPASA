import React from 'react';
import { ArrowLeft, ExternalLink, Share2 } from 'lucide-react';
import { AdCampaign, AdPlacement, NewsPost } from '../types';
import { AdSlot } from './AdSlot';
import { ResilientImage } from './ResilientImage';

interface NewsReaderProps {
  posts: NewsPost[];
  activeSlug: string | null; // null means /noticias archive
  onNavigateHome: () => void;
  onSelectSlug: (slug: string) => void;
  onSharePost: (post: NewsPost) => void;
  ads: AdCampaign[];
  onAdImpression: (id: string) => void;
  onAdClick: (id: string) => void;
  onOpenAdvertise: (placement?: AdPlacement) => void;
}

export const NewsReaderPage: React.FC<NewsReaderProps> = ({
  posts,
  activeSlug,
  onNavigateHome,
  onSelectSlug,
  onSharePost,
  ads,
  onAdImpression,
  onAdClick,
  onOpenAdvertise,
}) => {
  const published = posts.filter((p) => p.status === 'published');
  const activePost = activeSlug
    ? posts.find((p) => p.slug === activeSlug) || published[0]
    : published[0];

  const others = published.filter((p) => p.id !== activePost?.id);

  return (
    <div className="min-h-screen bg-[#050716] text-slate-100 pb-20">
      <div className="border-b border-[#1c254b] bg-[#070b1f]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al portal principal
          </button>
          <span className="text-xs text-slate-400 font-medium">
            Noticias &amp; Jornadas · FUCDECPASA
          </span>
        </div>
      </div>

      <AdSlot
        placement="header_leaderboard"
        ads={ads}
        onImpression={onAdImpression}
        onClickAd={onAdClick}
        onOpenAdvertise={onOpenAdvertise}
      />

      <main className="max-w-[1100px] mx-auto px-4 sm:px-8 pt-6">
        {!activePost ? (
          <div className="bg-[#0c122d] border border-[#1e2956] rounded-2xl p-10 text-center">
            <h1 className="font-display text-4xl font-extrabold text-white">
              Aún no hay noticias publicadas
            </h1>
            <p className="text-slate-400 mt-2">
              Publica una nota desde el Panel de Control en la pestaña Blog Noticias.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
            <article
              className={`bg-[#0b1029] border border-[#1d2754] rounded-2xl overflow-hidden ${
                activePost.fontPreset
                  ? `font-preset-${activePost.fontPreset} font-preset-scope`
                  : ''
              }`}
            >
              {activePost.imageUrl && (
                <div className="aspect-[16/9] bg-[#060919]">
                  <ResilientImage
                    src={activePost.imageUrl}
                    alt={activePost.title}
                    fallbackLabel={activePost.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    {activePost.breaking && (
                      <span className="font-bold text-[#ff4d6d]">Última Hora ·</span>
                    )}
                    <span className="text-[#00d1ff] font-semibold">{activePost.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePost.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      {activePost.views.toLocaleString('es-DO')} lecturas
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSharePost(activePost)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Compartir noticia
                  </button>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-[0.98] text-balance">
                  {activePost.title}
                </h1>

                <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed border-b border-[#1c2650] pb-5">
                  {activePost.summary}
                </p>

                <div className="space-y-4 text-slate-300 text-base leading-relaxed whitespace-pre-line">
                  {activePost.content}
                </div>

                {activePost.videoUrl && (
                  <div className="pt-4 border-t border-[#1c2650]">
                    <a
                      href={activePost.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-sm font-semibold transition-colors"
                    >
                      Ver video relacionado
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>
            </article>

            {/* Sidebar: More news & Ad slot */}
            <aside className="space-y-6">
              <div className="bg-[#0b1029] border border-[#1d2754] rounded-2xl p-5">
                <h2 className="font-display text-2xl font-extrabold text-white mb-4">
                  Más noticias recientes
                </h2>
                {others.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No hay otras publicaciones disponibles todavía.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {others.map((post) => (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => onSelectSlug(post.slug)}
                        className="w-full text-left group block border-b border-[#19224a] last:border-b-0 pb-4 last:pb-0 cursor-pointer"
                      >
                        <p className="text-xs text-slate-400 mb-1">
                          {post.category} · {post.publishedAt}
                        </p>
                        <h3 className="font-display text-xl font-bold text-white group-hover:text-[#FF6B00] transition-colors leading-tight">
                          {post.title}
                        </h3>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#0c122e] border border-[#222f66] rounded-2xl p-5 space-y-3">
                <p className="text-xs font-semibold text-[#00d1ff]">Espacio comercial</p>
                <h3 className="font-display text-2xl font-extrabold text-white">
                  Anuncia tu marca dentro de las noticias
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Conecta con lectores reales de Santo Domingo en cada jornada informativa.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAdvertise('infeed_card')}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Solicitar espacio
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};
