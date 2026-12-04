'use strict';
const legacyHashes = new Set(["top", "mobile-menu", "contenido", "inicio", "countdown-label", "offer-countdown", "days", "hours", "minutes", "seconds", "hero-title", "reconocerte", "escucha-muestra", "audio-sample-title", "alquimista-sample-audio", "ap-progress", "movimiento", "testimonios", "testimonial-sender", "testimonial-text", "testimonial-time", "prev", "dots", "next", "metodo", "incluye", "experiencia", "inversion", "barbara", "preguntas", "empieza"]);
const url = new URL(window.location.href);
const hash = url.hash.slice(1);
if (url.pathname === '/' && legacyHashes.has(hash)) {
  window.location.replace('/el-alquimista' + url.search + url.hash);
} else {
  const attributionKeys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','fbclid','gclid','ttclid'];
  for (const link of document.querySelectorAll('a[data-alquimista]')) {
    const target = new URL(link.href);
    for (const key of attributionKeys) if (url.searchParams.has(key)) target.searchParams.set(key, url.searchParams.get(key));
    link.href = target.pathname + target.search;
  }
}
for (const details of document.querySelectorAll('details.mobile-nav')) {
  details.addEventListener('keydown', (event) => { if (event.key === 'Escape' && details.open) { details.open = false; details.querySelector('summary').focus(); } });
}
