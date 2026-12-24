import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  createInitialAnalytics,
  DEFAULT_CMS_SNAPSHOT,
} from '../data/defaults';
import {
  AnalyticsState,
  CmsSnapshot,
  ContactMessage,
} from '../types';

const CMS_STORAGE_KEY = 'fucdec_cms_v2';
const ANALYTICS_STORAGE_KEY = 'fucdec_analytics_v2';
const VISITOR_ID_KEY = 'fucdec_visitor_uid';
const SESSION_VISIT_KEY = 'fucdec_session_counted';

// User's Supabase project from original configuration
const SUPABASE_URL = 'https://fnnfagrdcdfdfzgxbgvn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_SOyVId9SLzueGYyU_rBtVg_hbUcmI4r';
let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseInstance) return supabaseInstance;
  try {
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return supabaseInstance;
  } catch {
    return null;
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || `noticia-${Date.now()}`;
}

export function getPublicBaseUrl(customDomain?: string): string {
  const cleaned = customDomain?.trim().replace(/\/+$/, '');
  if (cleaned) {
    return cleaned.startsWith('http') ? cleaned : `https://${cleaned}`;
  }
  return window.location.origin;
}

export function formatShortDisplayUrl(path: string, customDomain?: string): string {
  const cleaned = customDomain?.trim().replace(/\/+$/, '');
  if (cleaned) {
    const shortHost = cleaned.replace(/^https?:\/\//i, '');
    return `${shortHost}${path}`;
  }
  const host = window.location.hostname;
  if (host.includes('ai.studio') || host.includes('run.app')) {
    return path;
  }
  return `${host}${path}`;
}

export function extractYoutubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (trimmed.includes('v=')) {
    return trimmed.split('v=')[1].split('&')[0];
  }
  if (trimmed.includes('youtu.be/')) {
    return trimmed.split('youtu.be/')[1].split('?')[0];
  }
  if (trimmed.includes('/shorts/')) {
    return trimmed.split('/shorts/')[1].split('?')[0];
  }
  if (trimmed.includes('/embed/')) {
    return trimmed.split('/embed/')[1].split('?')[0];
  }
  return trimmed;
}

export function loadCmsSnapshot(): CmsSnapshot {
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CMS_SNAPSHOT);
    const parsed = JSON.parse(raw) as Partial<CmsSnapshot>;
    return {
      config: {
        ...DEFAULT_CMS_SNAPSHOT.config,
        ...(parsed.config || {}),
        publicDomainUrl:
          parsed.config?.publicDomainUrl?.trim() ||
          DEFAULT_CMS_SNAPSHOT.config.publicDomainUrl,
        // Ensure admin password stays at least default if empty
        adminPassword: parsed.config?.adminPassword || '20262026',
      },
      gallery: Array.isArray(parsed.gallery)
        ? parsed.gallery
        : DEFAULT_CMS_SNAPSHOT.gallery,
      videos: Array.isArray(parsed.videos)
        ? parsed.videos
        : DEFAULT_CMS_SNAPSHOT.videos,
      news: Array.isArray(parsed.news) ? parsed.news : DEFAULT_CMS_SNAPSHOT.news,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return structuredClone(DEFAULT_CMS_SNAPSHOT);
  }
}

export function saveCmsSnapshot(snapshot: CmsSnapshot): {
  ok: boolean;
  error?: string;
} {
  try {
    const withTimestamp: CmsSnapshot = {
      ...snapshot,
      config: {
        ...snapshot.config,
        lastSavedAt: new Date().toISOString(),
      },
    };
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(withTimestamp));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Espacio local lleno. Reduce el tamaño de las imágenes.',
    };
  }
}

export function loadAnalytics(): AnalyticsState {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const raw = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return createInitialAnalytics();
    const parsed = JSON.parse(raw) as AnalyticsState;
    if (parsed.todayDate !== today) {
      const nextHistory = [...(parsed.dailyHistory || [])];
      if (!nextHistory.some((p) => p.date === today)) {
        nextHistory.push({ date: today, visits: 0 });
      }
      return {
        ...parsed,
        todayDate: today,
        todayVisits: 0,
        dailyHistory: nextHistory.slice(-14),
      };
    }
    return parsed;
  } catch {
    return createInitialAnalytics();
  }
}

export function saveAnalytics(state: AnalyticsState): void {
  try {
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues for analytics
  }
}

export async function recordVisitOnce(
  current: AnalyticsState,
  baseOffset: number
): Promise<AnalyticsState> {
  const today = new Date().toISOString().slice(0, 10);
  const alreadyCountedThisSession = sessionStorage.getItem(SESSION_VISIT_KEY) === '1';
  const isNewUniqueVisitor = !localStorage.getItem(VISITOR_ID_KEY);

  if (isNewUniqueVisitor) {
    localStorage.setItem(VISITOR_ID_KEY, `v-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  }

  let nextState: AnalyticsState = {
    ...current,
    totalVisits: Math.max(current.totalVisits, baseOffset),
  };

  if (!alreadyCountedThisSession) {
    sessionStorage.setItem(SESSION_VISIT_KEY, '1');
    const history = [...(nextState.dailyHistory || [])];
    const todayIdx = history.findIndex((d) => d.date === today);
    if (todayIdx >= 0) {
      history[todayIdx] = {
        ...history[todayIdx],
        visits: history[todayIdx].visits + 1,
      };
    } else {
      history.push({ date: today, visits: 1 });
    }

    nextState = {
      ...nextState,
      totalVisits: nextState.totalVisits + 1,
      todayVisits: nextState.todayVisits + 1,
      uniqueVisitors: nextState.uniqueVisitors + (isNewUniqueVisitor ? 1 : 0),
      dailyHistory: history.slice(-14),
    };
  }

  // Try Cloudflare Pages Function /api/visits if deployed on Cloudflare Pages with KV
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1600);
    const res = await fetch('/api/visits', {
      method: alreadyCountedThisSession ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: alreadyCountedThisSession ? undefined : JSON.stringify({ increment: true }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as {
        source?: string;
        total?: number | null;
        today?: number | null;
      };
      if (data.source === 'cloudflare-kv' && typeof data.total === 'number') {
        nextState = {
          ...nextState,
          totalVisits: baseOffset + data.total,
          todayVisits: typeof data.today === 'number' ? data.today : nextState.todayVisits,
        };
      }
    }
  } catch {
    // Expected in local dev or static deploy without KV binding
  }

  saveAnalytics(nextState);
  return nextState;
}

export async function compressImageFile(
  file: File,
  maxWidth = 1280,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen no válida'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function pushMessageToSupabase(
  msg: ContactMessage
): Promise<{ synced: boolean }> {
  const client = getSupabaseClient();
  if (!client) return { synced: false };
  try {
    const { error } = await client.from('mensajes').insert([
      {
        nombre: msg.nombre,
        sector: msg.sector,
        email: msg.email,
        motivo: msg.motivo,
        mensaje: msg.telefono ? `Tel: ${msg.telefono} | ${msg.mensaje}` : msg.mensaje,
      },
    ]);
    return { synced: !error };
  } catch {
    return { synced: false };
  }
}

export async function syncCmsToSupabase(snapshot: CmsSnapshot): Promise<{
  synced: boolean;
  reason?: string;
}> {
  const client = getSupabaseClient();
  if (!client) return { synced: false, reason: 'Cliente Supabase no inicializado' };
  try {
    const { error } = await client.from('cms_state').upsert(
      {
        id: 'fucdecpasa_main',
        payload: snapshot,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      return { synced: false, reason: error.message };
    }
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      reason: err instanceof Error ? err.message : 'Error de red',
    };
  }
}
export function normalizeRemoteCmsSnapshot(raw: unknown): CmsSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Partial<CmsSnapshot>;
  const base = loadCmsSnapshot();
  return {
    ...base,
    ...parsed,
    config: {
      ...base.config,
      ...(parsed.config || {}),
    },
    gallery: Array.isArray(parsed.gallery) ? parsed.gallery : base.gallery,
    videos: Array.isArray(parsed.videos) ? parsed.videos : base.videos,
    news: Array.isArray(parsed.news) ? parsed.news : base.news,
    messages: Array.isArray(parsed.messages) ? parsed.messages : base.messages,
  };
}

export async function loadCmsFromSupabase(): Promise<CmsSnapshot | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('cms_state')
      .select('payload')
      .eq('id', 'fucdecpasa_main')
      .maybeSingle();

    if (error || !data?.payload) return null;
    return normalizeRemoteCmsSnapshot(data.payload);
  } catch {
    return null;
  }
}

export function subscribeToCmsChanges(
  onRemoteUpdate: (snapshot: CmsSnapshot) => void
): (() => void) | null {
  const client = getSupabaseClient();
  if (!client) return null;

  const channel = client
    .channel('cms_state_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'cms_state',
        filter: 'id=eq.fucdecpasa_main',
      },
      (payload) => {
        const nextRow = payload.new as { payload?: unknown } | null;
        const normalized = normalizeRemoteCmsSnapshot(nextRow?.payload);
        if (normalized) {
          saveCmsSnapshot(normalized);
          onRemoteUpdate(normalized);
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
