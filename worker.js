// worker.js
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (request.method === 'POST') {
      const body = await request.text();
      if (body.length > 1_500_000) {
        return new Response(JSON.stringify({ error: 'payload_too_large' }), { status: 413, headers: cors });
      }
      const newId = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
      await env.WISHLISTS.put(newId, body, { expirationTtl: 60 * 60 * 24 * 180 });
      return new Response(JSON.stringify({ id: newId }), {
        status: 201,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    if (request.method === 'GET' && id) {
      const data = await env.WISHLISTS.get(id);
      if (!data) return new Response('Not found', { status: 404, headers: cors });
      return new Response(data, {
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    return new Response('Bad request', { status: 400, headers: cors });
  },
};
