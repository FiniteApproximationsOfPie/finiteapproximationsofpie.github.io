const art = document.querySelector('#art');
const canvas = document.querySelector('.pie canvas');
const button = document.querySelector('figure button');
const label = button.lastChild;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sting = new Audio();
sting.preload = 'none';
sting.src = 'studio.m4a';

const pixels = document.createElement('canvas');
const sample = pixels.getContext('2d');
const display = canvas.getContext('2d');
const sizes = [6, 9, 13, 19, 28, 42, 64, 96, 144];
let frame;

function finish(twinkle) {
  cancelAnimationFrame(frame);
  art.style.visibility = '';
  canvas.hidden = true;
  art.parentNode.classList.toggle('complete', twinkle);
}

function resolvePie() {
  finish(false);
  if (reduced.matches || !sample || !display) return;
  const start = performance.now();
  let last = -1;
  function paint(now) {
    const step = Math.floor(Math.max(0, now - start) / 165);
    if (step >= sizes.length) return finish(true);
    if (step !== last) {
      last = step;
      pixels.width = pixels.height = sizes[step];
      sample.imageSmoothingQuality = 'high';
      sample.drawImage(art, 0, 0, pixels.width, pixels.height);
      display.clearRect(0, 0, canvas.width, canvas.height);
      display.imageSmoothingEnabled = false;
      display.drawImage(pixels, 0, 0, canvas.width, canvas.height);
      canvas.hidden = false;
      art.style.visibility = 'hidden';
    }
    frame = requestAnimationFrame(paint);
  }
  paint(start);
}

function resetLabel() {
  label.textContent = reduced.matches ? 'Play studio sound' : 'Replay with sound';
}

button.addEventListener('click', () => {
  if (!sting.paused) {
    sting.pause();
    finish(false);
    resetLabel();
    return;
  }
  sting.currentTime = 0;
  label.textContent = 'Stop';
  sting.play().catch(() => { label.textContent = 'Sound unavailable'; });
  resolvePie();
});
sting.addEventListener('ended', resetLabel);
reduced.addEventListener('change', () => {
  finish(false);
  if (sting.paused) resetLabel();
});
function start() {
  if (!art.naturalWidth) return;
  resetLabel();
  button.hidden = false;
  resolvePie();
}
if (art.complete) start();
else art.addEventListener('load', start, { once: true });
