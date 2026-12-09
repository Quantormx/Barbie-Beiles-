'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readStoredCart, summarizeCart } = require('../ecosistema/store.js');
const { createHandler, parseRequestBody, resolveItems, isMercadoPagoUrl } = require('../api/checkout.js');

const catalog = [
  { slug: 'identity-reset', name: 'Identity Reset', kind: 'product', status: 'available', price: null, currency: 'USD' },
  { slug: 'el-alquimista', name: 'El Alquimista', kind: 'product', status: 'available', price: 37, currency: 'USD' },
  { slug: 'future', name: 'Future', kind: 'product', status: 'coming-soon', price: 50, currency: 'USD' },
  { slug: 'mentoria', name: 'Mentoría', kind: 'service', status: 'available', price: 100, currency: 'USD' }
];
const backendCatalog = [{ slug: 'el-alquimista', name: 'El Alquimista', kind: 'product', enabled: true, priceMinor: 3700, currency: 'MXN' }];
const configured = { COMMERCE_ENABLED: 'true', COMMERCE_FULFILLMENT_READY: 'true', MP_ACCESS_TOKEN: 'unit-test-only', MP_CURRENCY_ID: 'MXN', PUBLIC_SITE_URL: 'https://www.barbiebeiles.com' };
function response() {
  return { headers: {}, statusCode: null, payload: null, setHeader(k, v) { this.headers[k] = v; }, status(s) { this.statusCode = s; return this; }, json(p) { this.payload = p; return this; } };
}
function request(body = { items: ['el-alquimista'] }) { return { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://www.barbiebeiles.com' }, body }; }

test('stored cart rejects malformed structures and oversized content', () => {
  for (const raw of [null, '', '{', '{}', 'null', '"identity-reset"', 'x'.repeat(10001)]) assert.deepEqual(readStoredCart(raw, catalog), []);
});
test('stored cart retains unique available digital products only', () => {
  const raw = JSON.stringify(['identity-reset', 'identity-reset', 'future', 'mentoria', 'missing', { slug: 'el-alquimista' }, '__proto__', 'el-alquimista']);
  assert.deepEqual(readStoredCart(raw, catalog), ['identity-reset', 'el-alquimista']);
});
test('unknown price prevents any payable total, including a mixed priced basket', () => {
  assert.equal(summarizeCart(['identity-reset'], catalog).total, null);
  const summary = summarizeCart(['identity-reset', 'el-alquimista'], catalog);
  assert.equal(summary.total, null); assert.equal(summary.complete, false); assert.equal(summary.missingPrices, 1);
});
test('known-price cart does not duplicate digital licences and rejects mixed currencies', () => {
  assert.equal(summarizeCart(['el-alquimista', 'el-alquimista'], catalog).total, 37);
  const different = [...catalog, { slug: 'new', name: 'New', kind: 'product', status: 'available', price: 10, currency: 'MXN' }];
  assert.equal(summarizeCart(['new', 'el-alquimista'], different).total, null);
});
test('zero and nonfinite prices are not free or payable products', () => {
  for (const price of [0, -1, Infinity, NaN, '37']) {
    const changed = [{ ...catalog[1], price }];
    assert.equal(summarizeCart(['el-alquimista'], changed).total, null);
  }
});
test('request does not accept browser-supplied amounts, quantities, duplicates or object items', () => {
  for (const body of [null, '{}', 'oops', { items: [] }, { items: ['el-alquimista'], amount: 1 }, { items: [{ id: 'el-alquimista', price: 1 }] }, { items: ['el-alquimista', 'el-alquimista'] }, { items: ['../secret'] }]) assert.throws(() => parseRequestBody(body));
  assert.deepEqual(parseRequestBody('{"items":["el-alquimista"]}'), ['el-alquimista']);
});
test('server rejects missing prices, disabled services, unknown IDs and currency mismatch', () => {
  for (const modified of [{ ...backendCatalog[0], priceMinor: null }, { ...backendCatalog[0], priceMinor: 0 }, { ...backendCatalog[0], enabled: false }, { ...backendCatalog[0], kind: 'service' }, { ...backendCatalog[0], currency: 'USD' }]) assert.throws(() => resolveItems(['el-alquimista'], [modified], 'MXN'));
  assert.throws(() => resolveItems(['missing'], backendCatalog, 'MXN'));
});
test('inactive checkout never calls Mercado Pago', async () => {
  for (const env of [{}, { ...configured, COMMERCE_ENABLED: 'false' }, { ...configured, COMMERCE_FULFILLMENT_READY: 'false' }]) {
    let called = false;
    const handler = createHandler({ env, catalog: backendCatalog, fetchImpl: async () => { called = true; } });
    const res = response(); await handler(request(), res);
    assert.equal(res.statusCode, 503); assert.equal(called, false);
  }
});
test('server constructs trusted price and quantity, never accepts client amounts', async () => {
  let sent;
  const handler = createHandler({ env: configured, catalog: backendCatalog, uuid: () => 'reference', fetchImpl: async (_url, options) => { sent = JSON.parse(options.body); return { ok: true, json: async () => ({ init_point: 'https://www.mercadopago.com.mx/checkout/v1/redirect?pref_id=test' }) }; } });
  const res = response(); await handler(request(), res);
  assert.equal(res.statusCode, 200); assert.equal(sent.items[0].unit_price, 37); assert.equal(sent.items[0].quantity, 1); assert.equal(sent.items[0].currency_id, 'MXN'); assert.equal(sent.external_reference, 'delulu-reference');
  assert.match(sent.back_urls.success, /pago=regreso$/);
});
test('request from another origin and unsupported HTTP methods do not reach provider', async () => {
  let called = 0;
  const handler = createHandler({ env: configured, catalog: backendCatalog, fetchImpl: async () => { called++; } });
  const res = response(); const req = request(); req.headers.origin = 'https://example.com'; await handler(req, res); assert.equal(res.statusCode, 403);
  const get = response(); await handler({ ...request(), method: 'GET' }, get); assert.equal(get.statusCode, 405); assert.equal(called, 0);
});
test('provider errors leak neither payload nor credentials', async () => {
  const handler = createHandler({ env: configured, catalog: backendCatalog, fetchImpl: async () => { throw new Error('unit-test-only and sensitive provider detail'); } });
  const res = response(); await handler(request(), res); assert.equal(res.statusCode, 502); assert.doesNotMatch(JSON.stringify(res.payload), /unit-test-only|sensitive provider/);
});
test('only Mercado Pago HTTPS redirect URLs are accepted', () => {
  assert.equal(isMercadoPagoUrl('https://www.mercadopago.com.mx/checkout/v1/redirect?a=1'), true);
  for (const url of ['https://mercadopago.com.mx.evil.test/', 'javascript:alert(1)', 'http://www.mercadopago.com.mx/', 'https://user:password@www.mercadopago.com.mx/']) assert.equal(isMercadoPagoUrl(url), false);
});
test('test mode uses sandbox URL and never falls back to the live URL', async () => {
  const handler = createHandler({ env: { ...configured, MP_TEST_MODE: 'true' }, catalog: backendCatalog, fetchImpl: async () => ({ ok: true, json: async () => ({ init_point: 'https://www.mercadopago.com.mx/checkout/v1/redirect' }) }) });
  const res = response(); await handler(request(), res); assert.equal(res.statusCode, 502);
});
