const one = selector => document.querySelector(selector);
const film = one('video'), play = one('#play'), volume = one('#volume'), listen = one('#listen');
const seek = one('input[type=range]'), timer = one('time'), expand = one('#expand');
const link = one('.fallback');
const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0');
let heard = false;
function update() {
  const running = !film.paused;
  const audible = running && !film.muted;
  play.setAttribute('aria-label', running ? 'Pause demo' : 'Play demo');
  play.querySelector('path').setAttribute('d', running ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3l15 9-15 9z');
  listen.querySelector('span').textContent = audible ? 'Mute sound' : 'Hear the piano';
  listen.querySelector('use').setAttribute('href',audible ? '#mute' : '#sound');
  volume.setAttribute('aria-label',film.muted ? 'Unmute' : 'Mute');
  volume.querySelector('use').setAttribute('href',film.muted ? '#mute' : '#sound');
}
function progress() {
  const duration = Number.isFinite(film.duration) ? film.duration : 412;
  seek.max = duration;
  seek.value = film.currentTime;
  seek.style.setProperty('--progress', (film.currentTime / duration * 100) + '%');
  timer.textContent = clock(film.currentTime) + ' / ' + clock(Math.round(duration));
  seek.setAttribute('aria-valuetext',timer.textContent);
}
function start() {
  film.play().catch(error => {
    if (error.name !== 'AbortError') link.hidden = false;
    update();
  });
}
function toggle() { if (film.paused) start(); else film.pause(); }
listen.onclick = () => {
  if (!film.muted && !film.paused) { film.muted = true; return; }
  if (!heard) film.currentTime = 0;
  heard = true;
  film.muted = false;
  start();
};
volume.onclick = () => {
  film.muted = !film.muted;
  if (!film.muted) { heard = true; start(); }
};
play.onclick = toggle;
film.onclick = toggle;
seek.oninput = () => { heard = true; film.currentTime = Number(seek.value); progress(); };
for (const name of ['play','pause','volumechange']) film.addEventListener(name,update);
for (const name of ['timeupdate','loadedmetadata']) film.addEventListener(name,progress);
function showFallback() { link.hidden = false; }
film.addEventListener('error', showFallback);
film.querySelector('source:last-of-type')?.addEventListener('error', showFallback);
film.controls = false;
film.muted = true;
link.hidden = true;
for (const el of [play,volume,listen,seek,timer]) el.hidden = false;
const player = one('#performance');
if (document.fullscreenEnabled) {
  expand.hidden = false;
  expand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen();
  document.addEventListener('fullscreenchange',()=>expand.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen'));
} else if (film.webkitEnterFullscreen) {
  expand.hidden = false;
  expand.onclick = () => film.webkitEnterFullscreen();
}
update();
progress();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) start();

for (const button of document.querySelectorAll('#choices button')) {
  button.onclick = () => {
    one('#choices [aria-pressed=true]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    const shot = one('.screen img');
    shot.src = '/redfelt/' + button.dataset.shot + '.jpg';
    shot.alt = button.dataset.alt;
    if (matchMedia('(max-width:850px)').matches) shot.scrollIntoView({block:'nearest'});
  };
}
one('.checks a').onclick = () => { one('#release').open = true; };
if (location.hash === '#release') one('#release').open = true;
