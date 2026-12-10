(() => {
  const section = document.querySelector('.podcast');
  const composition = document.querySelector('.photo-composition');
  const dialog = document.getElementById('podcast-player');
  const iframe = document.getElementById('spotify-player');
  const openButton = document.querySelector('[data-open-player]');
  const closeButton = document.querySelector('[data-close-player]');
  const motionButton = document.querySelector('[data-motion-toggle]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionPaused = reducedMotion.matches;

  function updateMotion(paused) {
    motionPaused = paused;
    section.classList.toggle('motion-paused', paused);
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', paused ? 'Activar el movimiento de la sección' : 'Pausar el movimiento de la sección');
    motionButton.querySelector('[data-motion-label]').textContent = paused ? 'ACTIVAR MOVIMIENTO' : 'PAUSAR MOVIMIENTO';
    motionButton.querySelector('.motion-icon').textContent = paused ? '▷' : 'Ⅱ';
  }
  updateMotion(motionPaused);
  reducedMotion.addEventListener('change', event => updateMotion(event.matches));
  motionButton.addEventListener('click', () => updateMotion(!motionPaused));

  composition.addEventListener('pointermove', event => {
    if (motionPaused || reducedMotion.matches || event.pointerType !== 'mouse') return;
    const bounds = composition.getBoundingClientRect();
    composition.style.setProperty('--pointer-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 10}px`);
    composition.style.setProperty('--pointer-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 8}px`);
  });
  composition.addEventListener('pointerleave', () => {
    composition.style.setProperty('--pointer-x', '0px');
    composition.style.setProperty('--pointer-y', '0px');
  });

  function closePlayer() {
    dialog.close();
  }
  openButton.addEventListener('click', () => {
    if (typeof dialog.showModal !== 'function') {
      window.location.href = 'https://open.spotify.com/show/5TGE1KiW0iSHnQAOQyYTE5';
      return;
    }
    iframe.src = iframe.dataset.src;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  });
  closeButton.addEventListener('click', closePlayer);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closePlayer();
  });
  dialog.addEventListener('close', () => {
    // Removing the embed stops any audio when the player is dismissed.
    iframe.removeAttribute('src');
    document.body.style.overflow = '';
    openButton.focus();
  });
})();
