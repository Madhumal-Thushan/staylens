// The only thing that talks to Google. Deployed as the Edge Function `places`.
import { detailsFields, parseRequest, searchCall, summaryFields, toDetails, toPlace, toPlaces } from './core.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// [per caller, everyone together] per day. Chosen to stay inside Google's free amounts.
const limits = { search: [20, 30], details: [30, 30], summary: [60, 60], photo: [30, 30] } as const;

async function callerId(req: Request, salt: string) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ip));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function allowed(caller: string, action: keyof typeof limits) {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/take_quota`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_caller: caller, p_action: action, p_per_caller: limits[action][0], p_total: limits[action][1] }),
  });
  // If the counter cannot be read, do not spend money.
  if (!res.ok) throw new Error('quota unavailable');
  return (await res.json()) === true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(400, { error: 'bad_request' });
  const request = parseRequest(await req.json().catch(() => null));
  if (!request) return reply(400, { error: 'bad_request' });

  try {
    const key = Deno.env.get('GOOGLE_PLACES_API_KEY');
    if (!key) throw new Error('GOOGLE_PLACES_API_KEY is not set');
    const caller = await callerId(req, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    if (!(await allowed(caller, request.action))) return reply(429, { error: 'limit' });

    const headers = (mask: string) => ({ 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': mask, 'Content-Type': 'application/json' });

    if (request.action === 'search') {
      const { url, body, fieldMask } = searchCall(request);
      const res = await fetch(url, { method: 'POST', headers: headers(fieldMask), body: JSON.stringify(body) });
      if (!res.ok) return upstream(res);
      return reply(200, toPlaces((await res.json()).places ?? [], request));
    }

    const mask = request.action === 'details' ? detailsFields : summaryFields;
    const res = await fetch(`https://places.googleapis.com/v1/places/${request.id}`, { headers: headers(mask) });
    if (res.status === 404) return reply(404, { error: 'not_found' });
    if (!res.ok) return upstream(res);
    const place = await res.json();
    if (request.action === 'summary') return reply(200, toPlace(place, null));

    let photoUri: string | null = null;
    const photo = place.photos?.[0]?.name;
    if (photo && (await allowed(caller, 'photo'))) {
      const media = await fetch(`https://places.googleapis.com/v1/${photo}/media?maxWidthPx=800&skipHttpRedirect=true`, {
        headers: { 'X-Goog-Api-Key': key },
      });
      if (media.ok) photoUri = (await media.json()).photoUri ?? null;
    }
    return reply(200, toDetails(place, photoUri, null));
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    return reply(502, { error: 'upstream' });
  }
});

async function upstream(res: Response) {
  console.error('google', res.status, await res.text());
  return reply(502, { error: 'upstream' });
}
