/* CEO del Universo: interaction for the approved homepage podcast section. */
(() => {
  const section = document.getElementById('podcast');
  if (!section) return;

  const composition = section.querySelector('.photo-composition');
  const dialog = document.getElementById('podcast-player');
  const iframe = dialog?.querySelector('#spotify-player');
  const openButton = section.querySelector('[data-open-player]');
  const closeButton = dialog?.querySelector('[data-close-player]');
  const motionButton = section.querySelector('[data-motion-toggle]');
  const spotifyUrl = 'https://open.spotify.com/show/5TGE1KiW0iSHnQAOQyYTE5';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionPaused = reducedMotion.matches;
  let previousOverflow = '';

  function resetPhotoPosition() {
    if (!composition) return;
    composition.style.setProperty('--bb-podcast-pointer-x', '0px');
    composition.style.setProperty('--bb-podcast-pointer-y', '0px');
  }

  function updateMotion(paused) {
    motionPaused = paused;
    section.classList.toggle('motion-paused', paused);
    if (paused) resetPhotoPosition();
    if (!motionButton) return;
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', paused ? 'Activar el movimiento de la sección' : 'Pausar el movimiento de la sección');
    const label = motionButton.querySelector('[data-motion-label]');
    const icon = motionButton.querySelector('.motion-icon');
    if (label) label.textContent = paused ? 'ACTIVAR MOVIMIENTO' : 'PAUSAR MOVIMIENTO';
    if (icon) icon.textContent = paused ? '▷' : 'Ⅱ';
  }

  updateMotion(motionPaused);
  const handleMotionPreference = event => updateMotion(event.matches);
  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', handleMotionPreference);
  } else if (typeof reducedMotion.addListener === 'function') {
    reducedMotion.addListener(handleMotionPreference);
  }
  motionButton?.addEventListener('click', () => updateMotion(!motionPaused));

  composition?.addEventListener('pointermove', event => {
    if (motionPaused || reducedMotion.matches || event.pointerType !== 'mouse') return;
    const bounds = composition.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    composition.style.setProperty('--bb-podcast-pointer-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 10}px`);
    composition.style.setProperty('--bb-podcast-pointer-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 8}px`);
  });
  composition?.addEventListener('pointerleave', resetPhotoPosition);

  openButton?.addEventListener('click', () => {
    if (!dialog || !iframe || typeof dialog.showModal !== 'function') {
      window.location.assign(spotifyUrl);
      return;
    }
    if (dialog.open) return;
    previousOverflow = document.body.style.overflow;
    iframe.src = iframe.dataset.src;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    openButton.setAttribute('aria-expanded', 'true');
    closeButton?.focus();
  });
  closeButton?.addEventListener('click', () => {
    if (dialog?.open) dialog.close();
  });
  dialog?.addEventListener('click', event => {
    if (event.target !== dialog || !dialog.open) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog?.addEventListener('close', () => {
    // Unloading Spotify also stops audio when the visitor dismisses the player.
    iframe?.removeAttribute('src');
    document.body.style.overflow = previousOverflow;
    openButton?.setAttribute('aria-expanded', 'false');
    if (openButton?.isConnected) openButton.focus({preventScroll: true});
  });
})();
