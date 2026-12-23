
(() => {
  const film = document.getElementById('hero-film');
  const button = document.getElementById('film-control');
  const path = button.querySelector('path');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let requested = !reduce.matches && !navigator.connection?.saveData;
  let inFrame = !location.hash || location.hash === '#bb-inicio' || !('IntersectionObserver' in window);
  film.muted = true;
  film.autoplay = requested && inFrame;
  function sync() {
    const playing = !film.paused && !film.ended;
    const label = playing ? 'Pausar video de portada' : 'Reproducir video de portada';
    button.setAttribute('aria-label', label);
    button.title = label;
    path.setAttribute('d', playing ? 'M7 5h3v14H7zm7 0h3v14h-3z' : 'M7 4v16l13-8z');
  }
  function apply() {
    if (requested && inFrame && !document.hidden) {
      film.play().catch(sync);
    } else {
      film.pause();
    }
    sync();
  }
  film.addEventListener('play', sync);
  film.addEventListener('pause', sync);
  film.addEventListener('error', () => { button.hidden = true; });
  button.addEventListener('click', () => {
    requested = film.paused;
    film.autoplay = requested && inFrame;
    apply();
  });
  function preferenceChanged() {
    requested = !reduce.matches;
    film.autoplay = requested && inFrame;
    apply();
  }
  if (reduce.addEventListener) reduce.addEventListener('change', preferenceChanged);
  else reduce.addListener(preferenceChanged);
  document.addEventListener('visibilitychange', apply);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      inFrame = entries[entries.length - 1].isIntersecting;
      apply();
    });
    observer.observe(film);
  }
  button.hidden = !!film.error;
  apply();
})();

(()=>{
const $=s=>document.querySelector(s), body=document.body, tape=$('.track'), pause=$('#pause'), drawer=$('#drawer'), media=matchMedia('(prefers-reduced-motion: reduce)');
const workTitle = $('#work-title');
function syncWorkSpeed() {
  if (!workTitle.classList.contains('is-moving') || !tape.offsetWidth) return;
  // Las dos pistas recorren la mitad de su ancho por vuelta. El título avanza a un cuarto de la velocidad superior.
  const seconds = parseFloat(getComputedStyle(tape).animationDuration);
  const cycle = 4 * seconds * workTitle.offsetWidth / tape.offsetWidth;
  workTitle.style.setProperty('--work-cycle', cycle + 's');
}
const measure = new ResizeObserver(syncWorkSpeed);
measure.observe(tape);
measure.observe(workTitle);
function running(stopped) {
 workTitle.classList.toggle('is-moving', !stopped);
 tape.style.animationPlayState=stopped?'paused':'running';
 pause.setAttribute('aria-pressed',String(stopped));
 pause.setAttribute('aria-label',stopped?'Reanudar textos en movimiento':'Pausar textos en movimiento');
 pause.querySelector('path').setAttribute('d',stopped?'M7 4v16l13-8z':'M7 5h3v14H7zm7 0h3v14h-3z');
}
running(media.matches);media.addEventListener('change',e=>running(e.matches));
pause.onclick=()=>running(tape.style.animationPlayState!=='paused');
$('#showMenu').onclick=()=>drawer.showModal();
$('#hideMenu').onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.target.closest('a')||e.clientX>drawer.getBoundingClientRect().right) drawer.close()};
document.querySelectorAll('details.mobile-menu').forEach(menu=>{document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false})});
})();
(() => {
const modal=document.getElementById("bb-pictures"), $=q=>modal.querySelector(q),photos=['/assets/editorial/ceo-gesto.webp','/assets/editorial/ceo-mirada.webp','/assets/editorial/ceo-sonrisa.webp'],alts=["Bárbara con las manos a la altura de los hombros y la mirada hacia un lado","Primer plano de Bárbara mirando a cámara","Bárbara sonriendo con una mano bajo el mentón"];
let pos=0,touch=null;
const set=i=>{pos=(i+photos.length)%photos.length;$('.photo-large').dataset.slide=pos;$('.photo-large').src=photos[pos];$('.photo-large').alt="CEO del UNIVERSO · "+alts[pos];$('.view-controls span').textContent="0"+(pos+1)+" / 03"};
for(const btn of document.querySelectorAll('#podcast [data-portrait]')) btn.addEventListener('click',()=>{set(+btn.dataset.portrait);modal.showModal()});
$('.view-next').onclick=()=>set(pos+1);$('.view-prev').onclick=()=>set(pos-1);$('.view-close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')set(pos-1);if(e.key==='ArrowRight')set(pos+1)});
modal.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
modal.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>Math.max(48,Math.abs(dy)))set(pos+(dx<0?1:-1));touch=null},{passive:true});
})();

/* Formas de trabajar conmigo. Sin JavaScript, los enlaces apuntan a las cuatro secciones. */
(() => {
  const folder = document.querySelector('.work-folder');
  if (!folder) return;
  const list = folder.querySelector('.work-tabs');
  const tabs = [...list.querySelectorAll('a')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (!tabs.length || panels.some(panel => !panel)) return;

  function select(index, interact = false) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    if (!interact) return;
    const tab = tabs[index];
    tab.focus({preventScroll: true});
    if (location.hash !== tab.hash) history.replaceState(history.state, '', tab.hash);
    const rect = list.getBoundingClientRect();
    if (rect.bottom > innerHeight * .6 || rect.top < 0) {
      list.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
  }

  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index, true);
    });
    tab.addEventListener('keydown', event => {
      const routes = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0, End: tabs.length - 1, ' ': index
      };
      if (!Object.hasOwn(routes, event.key)) return;
      event.preventDefault();
      select(routes[event.key], true);
    });
  });

  function followHash(initial) {
    const index = tabs.findIndex(tab => tab.hash === location.hash);
    if (index !== -1) {
      select(index);
      if (!initial) list.scrollIntoView({block:'start'});
    } else if (initial || location.hash === '#trabajar-conmigo') {
      select(tabs.findIndex(tab => tab.hasAttribute('data-default')));
    }
  }
  followHash(true);
  window.addEventListener('hashchange', () => followHash(false));
})();
