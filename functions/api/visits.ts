// Cloudflare Pages Function: /api/visits
// Optional KV binding name: FUCDEC_KV (gracefully degrades if not bound)

interface Env {
  FUCDEC_KV?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string): Promise<void>;
  };
}

export const onRequestGet = async (context: { env: Env }) => {
  const today = new Date().toISOString().slice(0, 10);
  try {
    if (context.env?.FUCDEC_KV) {
      const rawTotal = await context.env.FUCDEC_KV.get('total_visits');
      const rawDaily = await context.env.FUCDEC_KV.get(`daily_${today}`);
      return Response.json({
        ok: true,
        source: 'cloudflare-kv',
        total: Number(rawTotal || 0),
        today: Number(rawDaily || 0),
        date: today,
      });
    }
  } catch {
    // Graceful fallback when KV is not configured
  }

  return Response.json({
    ok: true,
    source: 'client-fallback',
    total: null,
    today: null,
    date: today,
  });
};

export const onRequestPost = async (context: { env: Env; request: Request }) => {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const body = (await context.request.json().catch(() => ({}))) as { increment?: boolean };
    if (context.env?.FUCDEC_KV) {
      const currentTotal = Number((await context.env.FUCDEC_KV.get('total_visits')) || 0);
      const currentDaily = Number((await context.env.FUCDEC_KV.get(`daily_${today}`)) || 0);
      const nextTotal = body.increment !== false ? currentTotal + 1 : currentTotal;
      const nextDaily = body.increment !== false ? currentDaily + 1 : currentDaily;
      if (body.increment !== false) {
        await context.env.FUCDEC_KV.put('total_visits', String(nextTotal));
        await context.env.FUCDEC_KV.put(`daily_${today}`, String(nextDaily));
      }
      return Response.json({
        ok: true,
        source: 'cloudflare-kv',
        total: nextTotal,
        today: nextDaily,
        date: today,
      });
    }
  } catch {
    // Ignore KV failures cleanly
  }

  return Response.json({
    ok: true,
    source: 'client-fallback',
    total: null,
    today: null,
    date: today,
  });
};
