(() => {
  'use strict';
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    cards.forEach(card => { card.hidden = button.dataset.filter !== 'Todos' && card.dataset.category !== button.dataset.filter; if (!card.hidden) count++; });
    const label = document.querySelector('[data-catalog-count]');
    if (label) label.textContent = `${count} ${count === 1 ? 'producto digital' : 'productos digitales'}`;
  }));
  const frame = document.querySelector('[data-contact-form]');
  if (frame) {
    const query = new URLSearchParams(location.search);
    const embed = new URL(frame.dataset.tallySrc);
    const fallback = new URL('https://tally.so/r/e56GEQ');
    for (const key of ['servicio','producto','origen','utm_source','utm_medium','utm_campaign']) {
      const value = query.get(key);
      if (value) { embed.searchParams.set(key, value.slice(0,300)); fallback.searchParams.set(key,value.slice(0,300)); }
    }
    if (!embed.searchParams.has('origen')) embed.searchParams.set('origen','barbiebeiles.com');
    frame.dataset.tallySrc = embed.href;
    frame.src = embed.href;
    if (window.Tally) window.Tally.loadEmbeds();
    document.querySelector('[data-form-fallback]').href = fallback.href;
    const context = document.querySelector('[data-contact-context]');
    if(query.get('servicio')) context.textContent = 'Tu interés: ' + query.get('servicio').slice(0,200) + (query.get('producto') ? ' · '+query.get('producto').slice(0,200) : '');
    window.addEventListener('message', event => {
      if(event.origin !== 'https://tally.so') return;
      let payload = event.data;
      if(typeof payload === 'string') { try { payload = JSON.parse(payload); } catch { return; } }
      const height = Number(payload?.payload?.height || payload?.height);
      if(payload?.event === 'Tally.FormLoaded' && Number.isFinite(height) && height > 400 && height < 4000) frame.style.height = height + 'px';
    });
  }
  for (const menu of document.querySelectorAll('.mobile-menu')) {
    menu.addEventListener('keydown', event => { if (event.key === 'Escape') { menu.open=false; menu.querySelector('summary').focus(); } });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {menu.open=false;}));
  }
})();
