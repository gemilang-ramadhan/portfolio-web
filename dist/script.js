const menu = document.querySelector('#mobile-menu');
const toggle = document.querySelector('#menu-toggle');
const header = document.querySelector('.site-header');
const navLinks = header.querySelectorAll('a[href^="#"]:not(.wordmark)');
const sections = [...document.querySelectorAll('main > section')];

function setMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

toggle.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.hidden && !toggle.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

let active;
function updateHeader() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const section = atEnd ? sections.at(-1) :
    sections.findLast(item => item.getBoundingClientRect().top < innerHeight * .35);
  if (section === active) return;
  active = section;
  for (const link of navLinks) {
    if (link.hash === '#' + section?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
updateHeader();
document.querySelector('#year').textContent = new Date().getFullYear();

const clock = document.querySelector('#local-time');
const jakartaTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
});

function showLocalTime() {
  const now = new Date();
  const time = clock.querySelector('time');
  time.dateTime = now.toISOString();
  time.textContent = jakartaTime.format(now) + ' WIB';
  clock.hidden = false;
  setTimeout(showLocalTime, 60000 - now.getSeconds() * 1000);
}
showLocalTime();

// Enhance the readable, stacked project notes with keyboard-accessible tabs.
const tabList = document.querySelector('.project-tabs');
const tabs = [...tabList.querySelectorAll('button')];
const projectMedia = document.querySelectorAll('.thesis [data-panel]');

function selectProjectTab(selected) {
  for (const tab of tabs) {
    const active = selected === tab;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.inert = !active;
  }
  for (const media of projectMedia) {
    media.inert = media.dataset.panel !== selected.getAttribute('aria-controls');
  }
}

tabs.forEach((tab, index) => {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => selectProjectTab(tab));
  tab.addEventListener('keydown', event => {
    const target = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectProjectTab(tabs[target]);
    tabs[target].focus();
  });
});
selectProjectTab(tabs[0]);
tabList.hidden = false;

// Only animate blocks that start below the fold, once on first entry.
if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveals.unobserve(entry.target);
      entry.target.classList.add('revealed');
    }
  });
  const blocks = document.querySelectorAll(
    '.section > h2, .job, .project, .about, .profile-ledger, .credentials, .section-heading, .field-notes, #contact .wrap'
  );
  for (const block of blocks) {
    if (block.getBoundingClientRect().top >= innerHeight) reveals.observe(block);
  }
}

// JejakBatik app screens and training results.
const capstone = document.querySelector('.capstone');
const caption = capstone.querySelector('figcaption');
const captions = [
  caption.textContent,
  'Loss and accuracy during initial training and fine-tuning. Open the chart for a closer look.',
];
const evidence = document.querySelector('.evidence');
evidence.hidden = false;
evidence.querySelectorAll('button').forEach(
  (btn, index) =>
    (btn.onclick = () => {
      evidence
        .querySelectorAll('button')
        .forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      capstone.querySelectorAll('.phones a').forEach((a, i) => (a.hidden = i !== index));
      caption.textContent = captions[index];
    }),
);

// Keep the media unloaded until first entry or an explicit replay.
function introducePortfolio() {
  const dialog = document.querySelector('#showcase');
  const video = dialog.querySelector('video');
  const replay = document.querySelector('.film-replay');
  const key = 'portfolio.introSeen';
  if (!dialog.showModal || !video.canPlayType('video/mp4')) return;

  const play = dialog.querySelector('.film-toggle');
  const sound = dialog.querySelector('.film-sound');
  const seek = dialog.querySelector('input');
  const time = dialog.querySelector('.film-time');

  let fadeTimer;
  function showControls() {
    clearTimeout(fadeTimer);
    dialog.classList.remove('film-idle');
    if (!video.paused) {
      fadeTimer = setTimeout(() => dialog.classList.add('film-idle'), 2200);
    }
  }

  function updatePlay() {
    showControls();
    play.setAttribute('aria-label', video.paused ? 'Play introduction' : 'Pause introduction');
    play.querySelector('path').setAttribute('d', video.paused ? 'M6 4v16l14-8Z' : 'M6 5h3v14H6ZM15 5h3v14h-3Z');
  }
  function togglePlayback() {
    if (video.paused) video.play().catch(updatePlay);
    else video.pause();
  }
  function clockText(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  let pendingSeek = null;
  function updateTime() {
    if (pendingSeek !== null || !Number.isFinite(video.duration)) return;
    seek.disabled = !video.seekable.length || !video.seekable.end(0);
    // Keep the last step playable. Seeking to duration itself fires ended while paused.
    seek.max = video.duration - Number(seek.step);
    seek.value = video.currentTime;
    seek.style.setProperty('--played', (video.currentTime / video.duration) * 100 + '%');
    const elapsed = clockText(video.currentTime);
    time.textContent = elapsed + ' / ' + clockText(Math.round(video.duration));
    seek.setAttribute('aria-valuetext', elapsed);
  }
  video.addEventListener('play', updatePlay);
  video.addEventListener('pause', updatePlay);
  video.addEventListener('loadedmetadata', updateTime);
  video.addEventListener('timeupdate', updateTime);
  let mutedByAutoplay = false;
  let introGain;
  function fadeInSound() {
    mutedByAutoplay = false;
    // Web Audio ramps smoothly even on phones with hardware-only media volume.
    if (window.AudioContext && !introGain) {
      try {
        const context = new AudioContext();
        const gain = context.createGain();
        gain.connect(context.destination);
        context.createMediaElementSource(video).connect(gain);
        introGain = gain;
      } catch {
        // Keep native unmute available when the browser disallows Web Audio.
      }
    }
    if (introGain) {
      const { context, gain } = introGain;
      const now = context.currentTime;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(0, now);
      gain.linearRampToValueAtTime(1, now + 0.8);
      context.resume();
    }
    video.muted = false;
    if (video.paused) togglePlayback();
    showControls();
  }
  function updateSound() {
    sound.setAttribute('aria-label', video.muted ? 'Unmute introduction' : 'Mute introduction');
    sound.querySelector('.film-waves').setAttribute('d', video.muted
      ? 'm16 10 5 5m0-5-5 5'
      : 'M16 8q4 4 0 8M19 5q7 7 0 14');
  }
  video.addEventListener('volumechange', updateSound);
  video.addEventListener('ended', () => dialog.close());
  video.addEventListener('error', () => dialog.close());
  dialog.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') showControls();
  });
  dialog.addEventListener('input', showControls);
  video.addEventListener('click', event => {
    if (mutedByAutoplay && video.muted) fadeInSound();
    else if (dialog.classList.contains('film-idle') && event.pointerType !== 'mouse') showControls();
    else togglePlayback();
  });
  play.addEventListener('click', togglePlayback);
  sound.addEventListener('click', () => {
    mutedByAutoplay = false;
    video.muted = !video.muted;
  });
  // Let the decoder finish each seek before applying the latest slider position.
  seek.addEventListener('input', () => {
    if (video.seeking || pendingSeek !== null) pendingSeek = seek.valueAsNumber;
    else video.currentTime = seek.valueAsNumber;
  });
  video.addEventListener('seeked', () => {
    if (pendingSeek === null || video.seeking) return;
    const target = pendingSeek;
    pendingSeek = null;
    if (target !== video.currentTime) video.currentTime = target;
    else updateTime();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(fadeTimer);
    pendingSeek = null;
    video.pause();
    if (introGain) {
      introGain.gain.cancelScheduledValues(0);
      introGain.gain.value = 1;
      introGain.context.suspend();
    }
    video.removeAttribute('src');
    video.load();
    seek.disabled = true;
    seek.value = 0;
    seek.style.removeProperty('--played');
    seek.setAttribute('aria-valuetext', '0:00');
    time.textContent = '0:00 / 0:24';
    updatePlay();
    placeReplay();
  });

  async function openFilm(autoplay) {
    video.poster = './assets/showcase.jpg';
    video.src = matchMedia('(max-width: 680px)').matches
      ? './assets/mobile/showcase.mp4'
      : './assets/showcase.mp4';
    mutedByAutoplay = false;
    introGain?.context.resume();
    video.muted = false;
    updateSound();
    dialog.showModal();
    try { localStorage.setItem(key, '1'); } catch { /* No persistent storage available. */ }
    if (!autoplay) return;

    try {
      await video.play();
    } catch (error) {
      if (error.name !== 'NotAllowedError' || !dialog.open || !video.paused) return;
      // Retry once without sound. If all autoplay is blocked, leave Play ready with audio.
      mutedByAutoplay = true;
      video.muted = true;
      try {
        await video.play();
      } catch (retryError) {
        if (retryError.name === 'NotAllowedError') {
          mutedByAutoplay = false;
          video.muted = false;
        }
        updatePlay();
      }
    }
  }

  // In a narrow gutter, keep the opening view clear of the first job's text.
  // Tuck the disc away while reading down and return it on an upward scroll.
  const firstCopy = document.querySelector('.job-copy');
  let previousY = scrollY;
  let inGutter = false;
  function placeReplay() {
    if (dialog.open) return;
    const copy = firstCopy.getBoundingClientRect();
    inGutter = replay.offsetLeft >= copy.right;
    replay.classList.remove('reading');
    replay.style.removeProperty('--replay-lift');
    if (!inGutter && scrollY <= 0 && copy.top < innerHeight) {
      replay.style.setProperty('--replay-lift', 'calc(' + (innerHeight - copy.top) + 'px + var(--replay-edge))');
    }
  }

  replay.hidden = false;
  placeReplay();
  document.fonts.ready.then(placeReplay);
  window.addEventListener('resize', placeReplay);
  window.addEventListener('scroll', () => {
    if (!dialog.open && !inGutter) {
      if (scrollY <= 0) placeReplay();
      else {
        replay.style.removeProperty('--replay-lift');
        const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        replay.classList.toggle('reading', !atEnd && scrollY > previousY);
      }
    }
    previousY = scrollY;
  }, { passive: true });
  replay.addEventListener('click', () => openFilm(true));
  if (location.hash) return;
  try {
    if (localStorage.getItem(key) && !new URLSearchParams(location.search).has('intro')) return;
  } catch {
    // Storage can be disabled in a private browsing context.
  }
  openFilm(!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData);
}
introducePortfolio();
