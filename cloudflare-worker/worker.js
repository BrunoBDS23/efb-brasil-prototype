/** EFB Brasil — proxy AISWEB para Cloudflare Workers.
 * Segredos AISWEB devem ser cadastrados como Worker Secrets: AISWEB_API_KEY e AISWEB_API_PASS.
 * Configure AISWEB_BASE_URL e ALLOWED_ORIGIN como variáveis do Worker.
 * Este proxy não armazena respostas e não registra URLs/credenciais.
 */
const XML_HEADERS = {
  'content-type': 'application/xml; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};

function response(body, status, origin) {
  return new Response(body, { status, headers: {
    ...XML_HEADERS,
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, OPTIONS',
    'access-control-allow-headers': 'Content-Type',
    'vary': 'Origin',
  }});
}

function xmlError(message, status, origin) {
  const safe = String(message).replace(/[<&>]/g, ' ');
  return response(`<?xml version="1.0" encoding="UTF-8"?><efb-error>${safe}</efb-error>`, status, origin);
}

const ROUTES = {
  '/api/rotaer': { area: 'rotaer', param: 'icaoCode', key: 'icao', required: true },
  '/api/met': { area: 'met', param: 'icaoCode', key: 'icao', required: true },
  '/api/notam': { area: 'notam', param: 'icaocode', key: 'icao', required: true },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = env.ALLOWED_ORIGIN || '';
    const corsOrigin = origin === allowedOrigin ? origin : allowedOrigin;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: {
        'access-control-allow-origin': corsOrigin,
        'access-control-allow-methods': 'GET, OPTIONS',
        'access-control-allow-headers': 'Content-Type',
        'access-control-max-age': '86400',
        'vary': 'Origin',
      }});
    }
    if (request.method !== 'GET') return xmlError('Método não permitido.', 405, corsOrigin);
    if (!allowedOrigin || origin !== allowedOrigin) return xmlError('Origem não autorizada.', 403, corsOrigin);

    const route = ROUTES[url.pathname];
    if (!route) return xmlError('Rota não encontrada.', 404, corsOrigin);
    const icao = (url.searchParams.get(route.key) || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(icao)) return xmlError('Informe um código ICAO válido com quatro caracteres.', 400, corsOrigin);
    if (!env.AISWEB_API_KEY || !env.AISWEB_API_PASS) return xmlError('Credenciais AISWEB não configuradas no servidor.', 503, corsOrigin);
    if (!env.AISWEB_BASE_URL) return xmlError('Endereço-base AISWEB não configurado no servidor.', 503, corsOrigin);

    let upstream;
    try {
      const target = new URL(env.AISWEB_BASE_URL);
      if (target.protocol !== 'https:') return xmlError('O endereço AISWEB configurado deve usar HTTPS.', 500, corsOrigin);
      target.searchParams.set('apiKey', env.AISWEB_API_KEY);
      target.searchParams.set('apiPass', env.AISWEB_API_PASS);
      target.searchParams.set('area', route.area);
      target.searchParams.set(route.param, icao);
      upstream = await fetch(target.toString(), {
        method: 'GET',
        headers: { 'accept': 'application/xml, text/xml' },
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      return xmlError('Não foi possível consultar o AISWEB. Verifique conexão e configuração do servidor.', 502, corsOrigin);
    }
    if (!upstream.ok) return xmlError(`AISWEB respondeu com status HTTP ${upstream.status}.`, 502, corsOrigin);
    const body = await upstream.text();
    if (!body || body.length > 5_000_000) return xmlError('Resposta AISWEB vazia ou acima do limite permitido.', 502, corsOrigin);
    if (!/^\s*(<\?xml[^>]*>\s*)?<aisweb[\s>]/i.test(body)) return xmlError('Resposta recebida não corresponde ao XML esperado do AISWEB.', 502, corsOrigin);
    return response(body, 200, corsOrigin);
  },
};
