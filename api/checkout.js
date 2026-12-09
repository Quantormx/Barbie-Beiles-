'use strict';
const { randomUUID } = require('node:crypto');
const serverCatalog = require('./_catalog.json');

class CheckoutError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}
function parseRequestBody(body) {
  if (typeof body === 'string' || Buffer.isBuffer(body)) {
    if (Buffer.byteLength(body) > 4096) throw new CheckoutError(413, 'body_too_large', 'La solicitud es demasiado grande.');
    try { body = JSON.parse(body.toString()); } catch (_) { throw new CheckoutError(400, 'invalid_json', 'La solicitud no es válida.'); }
  }
  if (!body || Array.isArray(body) || typeof body !== 'object' || Object.keys(body).length !== 1 || !Object.prototype.hasOwnProperty.call(body, 'items')) throw new CheckoutError(400, 'invalid_body', 'La solicitud no es válida.');
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30 || body.items.some((id) => typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 90) || new Set(body.items).size !== body.items.length) throw new CheckoutError(400, 'invalid_items', 'Revisa los productos del carrito.');
  return body.items;
}
function resolveItems(ids, catalog, currency) {
  const byId = new Map(catalog.map((item) => [item.slug, item]));
  return ids.map((id) => {
    const item = byId.get(id);
    if (!item || item.kind !== 'product' || item.enabled !== true) throw new CheckoutError(400, 'unavailable_product', 'Uno de los productos ya no está disponible. Actualiza el carrito.');
    if (!Number.isSafeInteger(item.priceMinor) || item.priceMinor <= 0 || item.priceMinor > 100000000 || item.currency !== currency) throw new CheckoutError(409, 'price_unconfirmed', 'Los precios de tu selección todavía no están confirmados.');
    return { id: item.slug, title: item.name, quantity: 1, currency_id: currency, unit_price: item.priceMinor / 100, category_id: 'digital_content' };
  });
}
function getConfiguration(env) {
  // Deliberately fail closed until paid-order verification and digital delivery exist.
  if (env.COMMERCE_ENABLED !== 'true' || env.COMMERCE_FULFILLMENT_READY !== 'true' || !env.MP_ACCESS_TOKEN || !env.MP_CURRENCY_ID || !env.PUBLIC_SITE_URL) throw new CheckoutError(503, 'checkout_inactive', 'El pago en línea estará disponible próximamente. Tu carrito sigue guardado.');
  if (!['MXN', 'ARS', 'BRL', 'CLP', 'COP', 'PEN', 'UYU', 'USD'].includes(env.MP_CURRENCY_ID)) throw new CheckoutError(503, 'configuration_error', 'El pago todavía no está disponible.');
  let site;
  try { site = new URL(env.PUBLIC_SITE_URL); } catch (_) { throw new CheckoutError(503, 'configuration_error', 'El pago todavía no está disponible.'); }
  if (site.protocol !== 'https:' || site.username || site.password || site.search || site.hash || site.pathname !== '/') throw new CheckoutError(503, 'configuration_error', 'El pago todavía no está disponible.');
  return { currency: env.MP_CURRENCY_ID, site: site.origin, accessToken: env.MP_ACCESS_TOKEN };
}
function isMercadoPagoUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && /^(www\.|sandbox\.)?mercadopago\.(com(?:\.(mx|ar|br|co|uy|pe))?|cl)$/.test(url.hostname) && !url.username && !url.password; } catch (_) { return false; }
}
function createHandler({ env = process.env, catalog = serverCatalog, fetchImpl = globalThis.fetch, uuid = randomUUID } = {}) {
  return async function checkout(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const send = (status, data) => res.status(status).json(data);
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(405, { code: 'method_not_allowed', message: 'Usa el carrito para iniciar el pago.' }); }
    try {
      if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) throw new CheckoutError(415, 'content_type', 'La solicitud no es válida.');
      if (Number(req.headers['content-length']) > 4096) throw new CheckoutError(413, 'body_too_large', 'La solicitud es demasiado grande.');
      const ids = parseRequestBody(req.body);
      const config = getConfiguration(env);
      const origin = req.headers.origin;
      if (origin && origin !== config.site) throw new CheckoutError(403, 'origin_rejected', 'Abre el carrito desde el sitio de Barbie Beiles.');
      const items = resolveItems(ids, catalog, config.currency);
      const reference = 'delulu-' + uuid();
      const preference = {
        items,
        external_reference: reference,
        back_urls: {
          success: config.site + '/carrito?pago=regreso',
          pending: config.site + '/carrito?pago=pendiente',
          failure: config.site + '/carrito?pago=reintentar'
        },
        auto_return: 'approved',
        metadata: { storefront: 'universo-delulu', cart_ids: ids }
      };
      const response = await fetchImpl('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + config.accessToken, 'Content-Type': 'application/json' },
        body: JSON.stringify(preference),
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new CheckoutError(502, 'provider_unavailable', 'No pudimos preparar tu pago. Inténtalo de nuevo.');
      const result = await response.json();
      // In test mode, never redirect a shopper to the live checkout.
      const checkoutUrl = env.MP_TEST_MODE === 'true' ? result.sandbox_init_point : result.init_point;
      if (!isMercadoPagoUrl(checkoutUrl)) throw new CheckoutError(502, 'invalid_provider_response', 'No pudimos preparar tu pago. Inténtalo de nuevo.');
      return send(200, { url: checkoutUrl });
    } catch (error) {
      if (error instanceof CheckoutError) return send(error.status, { code: error.code, message: error.message });
      return send(502, { code: 'checkout_unavailable', message: 'No pudimos preparar tu pago. Tu carrito sigue guardado; vuelve a intentarlo.' });
    }
  };
}
module.exports = createHandler();
module.exports.createHandler = createHandler;
module.exports.parseRequestBody = parseRequestBody;
module.exports.resolveItems = resolveItems;
module.exports.getConfiguration = getConfiguration;
module.exports.isMercadoPagoUrl = isMercadoPagoUrl;
