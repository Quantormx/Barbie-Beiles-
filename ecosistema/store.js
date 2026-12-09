(function (root, factory) {
  'use strict';
  const helpers = factory();
  if (typeof module === 'object' && module.exports) module.exports = helpers;
  if (typeof document !== 'undefined') helpers.mount(document, root);
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const STORAGE_KEY = 'bb.universo-delulu.cart.v1';
  const MAX_ITEMS = 30;
  const isSlug = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 90;
  const isProduct = (item) => item && isSlug(item.slug) && typeof item.name === 'string' && item.kind === 'product' && item.status === 'available';
  function readStoredCart(raw, catalog) {
    try {
      if (typeof raw !== 'string' || raw.length > 10000) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const available = new Set(catalog.filter(isProduct).map((item) => item.slug));
      return [...new Set(parsed.filter((id) => isSlug(id) && available.has(id)))].slice(0, MAX_ITEMS);
    } catch (_) { return []; }
  }
  function summarizeCart(ids, catalog) {
    const byId = new Map(catalog.filter(isProduct).map((item) => [item.slug, item]));
    const items = [...new Set(ids)].map((id) => byId.get(id)).filter(Boolean);
    const priced = items.filter((item) => typeof item.price === 'number' && Number.isFinite(item.price) && item.price > 0 && /^[A-Z]{3}$/.test(item.currency));
    const currencies = [...new Set(priced.map((item) => item.currency))];
    const complete = items.length > 0 && priced.length === items.length && currencies.length === 1;
    return {
      items,
      count: items.length,
      missingPrices: items.length - priced.length,
      mixedCurrencies: currencies.length > 1,
      currency: currencies.length === 1 ? currencies[0] : null,
      // A partial basket is never represented as a payable total.
      total: complete ? priced.reduce((sum, item) => sum + Math.round(item.price * 100), 0) / 100 : null,
      complete
    };
  }
  function money(amount, currency) {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency, currencyDisplay: 'code', maximumFractionDigits: 2 }).format(amount);
  }
  async function mount(doc, win) {
    const targets = [...doc.querySelectorAll('[data-cart-items]')];
    if (!targets.length && !doc.querySelector('[data-add-to-cart], [data-cart-open]')) return;
    let catalog;
    try {
      const response = await win.fetch('/ecosistema/catalog.json', { credentials: 'same-origin' });
      if (!response.ok) throw new Error('Catalog unavailable');
      const json = await response.json();
      if (!Array.isArray(json)) throw new Error('Catalog malformed');
      catalog = json.filter(isProduct);
    } catch (_) {
      doc.querySelectorAll('[data-cart-notice], [data-cart-feedback]').forEach((node) => { node.textContent = 'No pudimos cargar el catálogo. Actualiza la página para intentarlo de nuevo.'; });
      doc.querySelectorAll('[data-add-to-cart], [data-checkout]').forEach((button) => { button.disabled = true; });
      return;
    }
    let ids;
    let persistent = true;
    try { ids = readStoredCart(win.localStorage.getItem(STORAGE_KEY), catalog); } catch (_) { ids = []; persistent = false; }
    const dialog = doc.getElementById('cart-dialog');
    if (dialog && !dialog.hasAttribute('aria-label') && !dialog.hasAttribute('aria-labelledby')) dialog.setAttribute('aria-label', 'Tu carrito');
    let opener = null;
    let priorOverflow = '';
    let busy = false;
    const checkoutConfigured = doc.documentElement.dataset.commerceEnabled === 'true';
    const announce = (message) => doc.querySelectorAll('[data-cart-feedback]').forEach((node) => { node.textContent = message; });
    const persist = () => {
      try { win.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); } catch (_) { persistent = false; }
    };
    const closeCart = () => { if (dialog?.open) dialog.close(); };
    const openCart = (trigger) => {
      opener = trigger || doc.activeElement;
      if (dialog && typeof dialog.showModal === 'function') {
        if (!dialog.open) { priorOverflow = doc.body.style.overflow; dialog.showModal(); doc.body.style.overflow = 'hidden'; }
      } else if (!doc.querySelector('[data-cart-page]')) { win.location.assign('/carrito'); }
    };
    function render() {
      const summary = summarizeCart(ids, catalog);
      doc.querySelectorAll('[data-cart-count]').forEach((node) => { node.textContent = String(summary.count); });
      for (const target of targets) {
        const fragment = doc.createDocumentFragment();
        if (!summary.count) {
          const empty = doc.createElement('p'); empty.className = 'cart-empty'; empty.textContent = 'Tu próxima versión empieza con una elección. Explora Universo Delulu y encuentra la tuya.'; fragment.append(empty);
        }
        for (const item of summary.items) {
          const row = doc.createElement('article'); row.className = 'cart-item';
          const info = doc.createElement('div'); info.className = 'cart-item-info';
          const link = doc.createElement('a'); link.className = 'cart-item-name'; link.href = '/universo-delulu/' + item.slug; link.textContent = item.name;
          const meta = doc.createElement('p'); meta.className = 'cart-item-meta'; meta.textContent = 'Producto digital';
          const price = doc.createElement('p'); price.className = 'cart-item-price';
          price.textContent = typeof item.price === 'number' && item.price > 0 && Number.isFinite(item.price) && /^[A-Z]{3}$/.test(item.currency) ? money(item.price, item.currency) : 'Precio por definir';
          const remove = doc.createElement('button'); remove.type = 'button'; remove.className = 'cart-remove'; remove.dataset.cartRemove = item.slug; remove.textContent = 'Quitar'; remove.setAttribute('aria-label', 'Quitar ' + item.name + ' del carrito');
          info.append(link, meta, price); row.append(info, remove); fragment.append(row);
        }
        target.replaceChildren(fragment);
      }
      doc.querySelectorAll('[data-cart-total]').forEach((node) => {
        node.textContent = !summary.count ? 'Tu carrito está vacío' : summary.total === null ? 'Total pendiente de definir' : 'Total: ' + money(summary.total, summary.currency);
      });
      let notice = '';
      if (summary.count && summary.missingPrices) notice = 'Estamos definiendo los precios. Puedes guardar tu selección; el pago todavía no está disponible.';
      else if (summary.mixedCurrencies) notice = 'Estos productos tienen monedas distintas. El pago estará disponible cuando los precios estén confirmados.';
      else if (summary.count && !checkoutConfigured) notice = 'Estamos preparando el pago en línea. Tu selección queda guardada.';
      if (!persistent) notice += ' Tu navegador no permite guardar la selección al cerrar esta página.';
      doc.querySelectorAll('[data-cart-notice]').forEach((node) => { node.textContent = notice.trim(); });
      doc.querySelectorAll('[data-checkout]').forEach((button) => {
        button.disabled = busy || !summary.complete || !checkoutConfigured;
        button.textContent = busy ? 'Preparando tu pago…' : checkoutConfigured ? 'Continuar al pago' : 'Pago disponible próximamente';
      });
      doc.querySelectorAll('[data-cart-clear]').forEach((button) => { button.disabled = !summary.count || busy; });
      doc.querySelectorAll('[data-add-to-cart]').forEach((button) => {
        if (!button.dataset.cartOriginalLabel) button.dataset.cartOriginalLabel = button.textContent.trim();
        const available = catalog.some((item) => item.slug === button.dataset.addToCart);
        button.disabled = !available;
        button.textContent = ids.includes(button.dataset.addToCart) ? 'En tu carrito' : button.dataset.cartOriginalLabel;
      });
    }
    doc.addEventListener('click', async (event) => {
      const target = event.target.closest('button, a');
      if (!target) return;
      if (target.hasAttribute('data-cart-open')) { event.preventDefault(); render(); openCart(target); }
      if (target.hasAttribute('data-cart-close')) { event.preventDefault(); closeCart(); }
      if (target.hasAttribute('data-add-to-cart')) {
        event.preventDefault();
        const id = target.dataset.addToCart;
        const item = catalog.find((product) => product.slug === id);
        if (!item) return;
        if (!ids.includes(id)) { ids = [...ids, id].slice(0, MAX_ITEMS); persist(); announce(item.name + ' añadido a tu carrito.'); }
        else announce(item.name + ' ya está en tu carrito.');
        render(); openCart(target);
      }
      if (target.hasAttribute('data-cart-remove')) {
        const item = catalog.find((product) => product.slug === target.dataset.cartRemove);
        const container = target.closest('[data-cart-items]');
        ids = ids.filter((id) => id !== target.dataset.cartRemove); persist(); render();
        announce((item?.name || 'Producto') + ' eliminado del carrito.');
        (container?.querySelector('button') || dialog?.querySelector('[data-cart-close]') || doc.querySelector('[data-cart-page] a'))?.focus();
      }
      if (target.hasAttribute('data-cart-clear')) { ids = []; persist(); render(); announce('Carrito vacío.'); }
      if (target.hasAttribute('data-checkout')) {
        const summary = summarizeCart(ids, catalog);
        if (busy || !summary.complete || !checkoutConfigured) return;
        event.preventDefault(); busy = true; render();
        doc.querySelectorAll('[data-checkout-error]').forEach((node) => { node.textContent = ''; });
        try {
          const response = await win.fetch('/api/checkout', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: ids }), signal: AbortSignal.timeout(15000) });
          const result = await response.json();
          if (!response.ok || !result.url) throw new Error(result.message || 'No pudimos preparar el pago. Inténtalo de nuevo.');
          const destination = new URL(result.url);
          if (destination.protocol !== 'https:' || !/^(www\.|sandbox\.)?mercadopago\.(com(?:\.(mx|ar|br|co|uy|pe))?|cl)$/.test(destination.hostname)) throw new Error('No pudimos abrir el pago. Inténtalo de nuevo.');
          win.location.assign(destination.href);
        } catch (error) {
          doc.querySelectorAll('[data-checkout-error]').forEach((node) => { node.textContent = error.name === 'TimeoutError' ? 'El pago está tardando más de lo esperado. Tu carrito sigue guardado; vuelve a intentarlo.' : error.message; });
        } finally { busy = false; render(); }
      }
    });
    if (dialog) {
      dialog.addEventListener('click', (event) => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeCart(); } });
      dialog.addEventListener('close', () => { doc.body.style.overflow = priorOverflow; if (opener?.isConnected) opener.focus(); });
    }
    win.addEventListener('storage', (event) => { if (event.key === STORAGE_KEY || event.key === null) { ids = readStoredCart(event.newValue, catalog); render(); } });
    if (new URLSearchParams(win.location.search).has('pago')) {
      doc.querySelectorAll('[data-checkout-error]').forEach((node) => { node.textContent = 'El regreso desde Mercado Pago no confirma el pago. La confirmación llegará cuando el pedido haya sido verificado.'; });
    }
    render();
  }
  return { STORAGE_KEY, readStoredCart, summarizeCart, mount };
});
