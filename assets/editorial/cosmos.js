(() => {
  const trigger = document.querySelector('[data-cosmos-open]');
  const dialog = document.getElementById('cosmos-player');
  if (!trigger || !dialog || !dialog.showModal) return;
  const movie = dialog.querySelector('video');
  const fail = dialog.querySelector('.cos-fail');
  let opener;
  trigger.addEventListener('click', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (dialog.open) return;
    opener = document.activeElement;
    for (const other of document.querySelectorAll('video')) {
      if (other !== movie && !other.paused) other.pause();
    }
    fail.hidden=true;
    dialog.showModal();
    trigger.setAttribute('aria-expanded','true');
    if (!movie.hasAttribute('src') || movie.error) {
      movie.poster = movie.dataset.poster;
      movie.src = trigger.href;
    } else if (movie.ended) movie.currentTime = 0;
    movie.play().catch(() => {if (movie.error) fail.hidden=false;});
  });
  movie.addEventListener('error', () => { if (dialog.open) fail.hidden=false; });
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e => { if(e.target===dialog) dialog.close() });
  dialog.addEventListener('close', () => {
    movie.pause();
    if (movie.readyState > 0) movie.currentTime=0;
    trigger.setAttribute('aria-expanded','false');
    if (opener?.isConnected && opener!==document.body) opener.focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && dialog.open) movie.pause(); });
})();
