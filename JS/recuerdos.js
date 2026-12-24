const sky = document.querySelector('.night-sky');
if (sky) {
  for (let i = 0; i < 46; i++) {
    const star = document.createElement('i');
    star.className = 'night-star';
    star.style.setProperty('--x', `${Math.random() * 100}%`);
    star.style.setProperty('--y', `${Math.random() * 100}%`);
    star.style.setProperty('--size', `${Math.random() * 2 + 1}px`);
    star.style.setProperty('--duration', `${Math.random() * 2 + 2.5}s`);
    star.style.setProperty('--delay', `${Math.random() * -4}s`);
    sky.append(star);
  }
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  document.querySelectorAll('a[data-transition]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.body.classList.add('page-leaving');
      window.setTimeout(() => { window.location.href = link.href; }, 190);
    });
  });
}

const audio = document.querySelector('#audioTrack');
if (audio) {
  const trackRows = [...document.querySelectorAll('.track-row')];
  const title = document.querySelector('#trackTitle');
  const artist = document.querySelector('#trackArtist');
  const status = document.querySelector('#playerStatus');
  const recordScene = document.querySelector('.record-scene');
  let activeTrack = 0;

  function selectTrack(index, autoplay = true) {
    activeTrack = (index + trackRows.length) % trackRows.length;
    const row = trackRows[activeTrack];
    audio.src = encodeURI(row.dataset.file);
    title.textContent = row.dataset.title;
    artist.textContent = row.dataset.artist;
    audio.setAttribute('aria-label', `Reproducir ${row.dataset.title} de ${row.dataset.artist}`);
    trackRows.forEach((item, itemIndex) => {
      item.classList.toggle('is-active', itemIndex === activeTrack);
      if (itemIndex === activeTrack) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    if (autoplay) {
      audio.play().then(() => { status.textContent = `Reproduciendo ${row.dataset.title}.`; })
        .catch(error => {
          status.textContent = error.name === 'NotAllowedError'
            ? 'Pulsa reproducir en el control de audio.'
            : 'No se pudo iniciar esa pista. Prueba reproducirla desde el control de audio.';
        });
    }
  }

  audio.addEventListener('play', () => {
    recordScene?.classList.add('is-playing');
    status.textContent = `Reproduciendo ${title.textContent}.`;
  });
  audio.addEventListener('pause', () => recordScene?.classList.remove('is-playing'));
  audio.addEventListener('ended', () => {
    if (activeTrack < trackRows.length - 1) selectTrack(activeTrack + 1, true);
  });
  audio.addEventListener('error', () => {
    recordScene?.classList.remove('is-playing');
    status.textContent = 'No se pudo cargar el MP3. Revisa que los archivos sigan en media/musica.';
  });
  trackRows.forEach((row, index) => row.addEventListener('click', () => selectTrack(index, true)));
}

const photoDialog = document.querySelector('#photoDialog');
if (photoDialog) {
  const enlarged = document.querySelector('#largePhoto');
  const caption = document.querySelector('#photoCaption');
  document.querySelectorAll('.photo-open').forEach(button => {
    button.addEventListener('click', () => {
      const photo = button.querySelector('img');
      enlarged.src = photo.src;
      enlarged.alt = photo.alt;
      caption.textContent = button.dataset.caption;
      photoDialog.showModal();
    });
  });
  photoDialog.addEventListener('click', event => {
    if (event.target === photoDialog) photoDialog.close();
  });
}
