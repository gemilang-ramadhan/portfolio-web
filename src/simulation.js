import samples from './trajectory.json';
import { plan } from './navigation.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Positions exported at 10 Hz by the DDPG-LazyTheta + DDPG-SAPF run.
// Map units are metres. Keep north up by flipping y only at the SVG boundary.
const fixed = [
  [20, 20],
  [40, 20],
  [10, 10],
  [30, 10],
  [17, 16.5],
  [41, 16],
];
const crossings = [
  [15, 8, 0.5, 105],
  [37, 22, 0.25, 215],
];
const obstacleAt = ([x, y, speed, degrees], t) => {
  const a = (degrees * Math.PI) / 180;
  return [x + t * speed * Math.cos(a), y + t * speed * Math.sin(a)];
};
const lerp = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const points = (route) => route.map(([x, y]) => x + ',' + (33 - y)).join(' ');
const end = (samples.length - 1) / 10;
const distances = [0];
for (let i = 1; i < samples.length; i++)
  distances.push(distances[i - 1] + length(samples[i], samples[i - 1]));
const root = document.querySelector('.sim');
const film = document.querySelector('#showcase');
const map = root.querySelector('.plot-map');
const slider = root.querySelector('input');
const play = root.querySelector('.run-play');
const rate = root.querySelector('.rate');
const label = root.querySelector('.instruction');
const readout = root.querySelectorAll('.readout span');
const modes = root.querySelectorAll('.mode [aria-pressed]');
const elapsed = root.querySelector('.elapsed');
const pin = (x, y) => 'translate(' + x + ' ' + (33 - y) + ')';
map.innerHTML = `
 <defs>
   <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 5V0H5" stroke="#406074" stroke-width=".07" fill="none"/>
    <path d="M0 .25V0H.25" stroke="#82aab8" stroke-width=".15" fill="none"/>
   </pattern>
   <radialGradient id="fan"><stop stop-color="#63ebff" stop-opacity=".34"/><stop offset="1" stop-color="#63ebff" stop-opacity=".05"/></radialGradient>
 </defs>
 <rect width="50" height="33" fill="url(#grid)" stroke="#547181" stroke-width=".07"/>
 <g class="axis"><text x=".6" y="1.8">50 × 33 m</text><text x="44.8" y="31.8">5 m</text><path d="M44 32.7v-.35h5v.35" stroke="currentColor" fill="none" stroke-width=".1"/></g>
 ${fixed.map(([x, y]) => `<g transform="${pin(x, y)}"><circle r="1.75" fill="#fc605720" stroke="#ff7068" stroke-dasharray=".46 .25" stroke-width=".1"/><circle r=".31" fill="#ff7068"/></g>`).join('')}
 <g class="crossings">${crossings
   .map(
     (
       c,
     ) => `<g><line x1="${c[0]}" y1="${33 - c[1]}" x2="${obstacleAt(c, end)[0]}" y2="${33 - obstacleAt(c, end)[1]}" stroke="#ffb35c" opacity=".68" stroke-width=".11" stroke-dasharray=".46 .31"/>
 <g class="moving"><circle r="1.12" fill="#ffb35c25"/><path d="M1 0L-.8-.54 -.53 0 -.8 .54Z" fill="#ffb35c"/></g></g>`,
   )
   .join('')}</g>
 <polyline class="planned" fill="none" stroke="#d0e5f0" stroke-width=".14" opacity=".72" stroke-dasharray=".45 .36"/>
 <polyline class="trail" fill="none" stroke="#58edff" stroke-linejoin="round" stroke-width=".24"/>
 <g transform="translate(1 25)"><circle r=".43" fill="#58edff"/><text x="-.6" y="2.6">Start</text></g>
 <g class="midpoint" transform="translate(25 13)"><path d="M0-.68 .68 0 0 .68 -.68 0Z" fill="#fff"/><text text-anchor="middle" y="-1.7">Waypoint</text></g>
 <g class="goal"><circle r=".72" fill="#061c25" stroke="#83f1be" stroke-width=".2"/><circle r=".25" fill="#83f1be"/><text x=".5" y="2.65" text-anchor="end">Goal</text></g>
 <g class="vessel">
   <path d="M0 0 5.142 -6.128A8 8 0 0 1 5.142 6.128Z" fill="url(#fan)" stroke="#60eaff66" stroke-width=".08"/>
   <g class="hull">
     <path d="M-1.72-.53Q.84-.88 1.9 0Q.84.88-1.72.53Z" stroke="#103768" stroke-width=".11" fill="#fff"/>
     <path d="M-1.58-.38h.72v.76h-.72ZM-.32-.39H.8v.78H-.32Z" fill="#1766aa"/>
     <path d="M-1.7.5v-.18l.58.23Z" fill="#149760"/>
     <rect x="-.6" y="-.53" width=".2" height=".4" fill="#141922"/>
     <circle cx="1.12" r=".12" fill="#acc5db"/>
   </g>
 </g>`;
const vessel = map.querySelector('.vessel'),
  trail = map.querySelector('.trail'),
  planned = map.querySelector('.planned');
const movers = map.querySelectorAll('.moving');
const goal = map.querySelector('.goal');
const routeText = points(samples);
const routeLength = distances.at(-1);

let seconds = 0,
  sandbox = false,
  running = !reduced.matches,
  speed = 2,
  frame = 0,
  last = null,
  visible = false;
let position, heading, path, history, travelled, renderVessel;
const speedAt = (i) =>
  length(samples[Math.max(0, i - 1)], samples[Math.min(i + 1, samples.length - 1)]) /
  (i > 0 && i < samples.length - 1 ? 0.2 : 0.1);
function writeValue(node, value) {
  if (node.textContent !== value) node.textContent = value;
}
function draw() {
  let velocity;
  if (!sandbox) {
    const k = Math.min(samples.length - 2, Math.floor(seconds * 10)),
      f = seconds * 10 - k;
    position = lerp(samples[k], samples[k + 1], f);
    const [x, y] = samples[k],
      [u, v] = samples[k + 1];
    heading = k === 0 ? Math.atan2(samples[2][1] - y, samples[2][0] - x) : Math.atan2(v - y, u - x);
    travelled = distances[k] + f * (distances[k + 1] - distances[k]);
    velocity = speedAt(Math.round(seconds * 10));
    // Reveal the recorded polyline by distance instead of rebuilding it every frame.
    trail.setAttribute('stroke-dasharray', travelled + ' ' + routeLength);
    movers.forEach((m, i) =>
      m.setAttribute(
        'transform',
        pin(...obstacleAt(crossings[i], seconds)) + ' rotate(' + -crossings[i][3] + ')',
      ),
    );
    slider.value = seconds;
    writeValue(elapsed, seconds.toFixed(1) + ' / ' + end + ' s');
  } else {
    velocity = path.length ? 1.5 : 0;
    trail.setAttribute('points', points([...history, position]));
    planned.setAttribute('points', points([position, ...path]));
    writeValue(elapsed, seconds.toFixed(1) + ' s');
  }
  vessel.setAttribute('transform', pin(...position) + ' rotate(' + (-heading * 180) / Math.PI + ')');
  renderVessel?.(position, heading, travelled, velocity);
  writeValue(readout[0], travelled.toFixed(1) + ' m');
  writeValue(readout[1], velocity.toFixed(2) + ' m/s');
  writeValue(readout[2], position.map((x) => x.toFixed(1)).join(', '));
}
function advance(dt) {
  const next = path[0];
  if (!next) return;
  const d = length(position, next),
    step = Math.min(d, dt * 1.5);
  heading = Math.atan2(next[1] - position[1], next[0] - position[0]);
  position = d ? lerp(position, next, step / d) : next;
  travelled += step;
  seconds += step / 1.5;
  if (step === d) {
    history.push(path.shift());
    if (!path.length) label.textContent = 'Waypoint reached. Tap the grid for a new route.';
  }
}
function canAnimate() {
  return running && visible && !root.inert && !film.open && !document.hidden;
}
function update(now) {
  frame = 0;
  if (!canAnimate()) return;
  const dt = last === null ? 0 : Math.min(0.12, (now - last) / 1000) * speed;
  last = now;
  if (sandbox) advance(dt);
  else seconds = Math.min(end, seconds + dt);
  draw();
  if ((!sandbox && seconds === end) || (sandbox && !path.length)) setPlaying(false);
  else if (!sandbox || path.length) frame = requestAnimationFrame(update);
}
function setPlaying(on) {
  running = on;
  play.classList.toggle('paused', !running);
  play.setAttribute('aria-label', on ? 'Pause run' : 'Play run');
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (canAnimate()) {
    // Start each run from its first frame timestamp, which can predate the play event.
    last = null;
    frame = requestAnimationFrame(update);
  }
}
function reset() {
  seconds = 0;
  position = [1, 8];
  heading = 0;
  history = [position];
  travelled = 0;
  path = [];
  goal.setAttribute('transform', pin(48, 13));
  planned.setAttribute('points', routeText);
  if (sandbox) trail.removeAttribute('stroke-dasharray');
  else trail.setAttribute('points', routeText);
  label.textContent = sandbox
    ? 'Tap the grid to set a waypoint. Simplified planner with fixed obstacles only.'
    : 'Recorded simulation · Dashed path shows the remaining track. Speed is estimated from positions.';
  draw();
  setPlaying(!reduced.matches && !sandbox);
}
function setMode(next) {
  if (next === sandbox) return;
  sandbox = next;
  modes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === Number(sandbox))));
  root.classList.toggle('sandbox', sandbox);
  slider.hidden = sandbox;
  map.setAttribute('role', sandbox ? 'button' : 'img');
  map.setAttribute(
    'aria-label',
    sandbox
      ? 'Set a waypoint on the grid or press Enter to route to the goal'
      : 'LSS-01 trajectory with six fixed and two moving obstacles',
  );
  if (sandbox) map.setAttribute('tabindex', '0');
  else map.removeAttribute('tabindex');
  reset();
}
function navigate(target) {
  const route = plan(
    position,
    target,
    fixed.map(([x, y]) => [x, y, 1.75]),
  );
  if (route.length < 2) {
    label.textContent = 'Select another point farther from the boat.';
    return;
  }
  history.push(position);
  path = route.slice(1);
  goal.setAttribute('transform', pin(...path.at(-1)));
  label.textContent = 'Routing to the nearest clear point · Fixed obstacles only.';
  draw();
  setPlaying(true);
}
map.onclick = (e) => {
  if (!sandbox) return;
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse());
  navigate([p.x, 33 - p.y]);
};
map.onkeydown = (e) => {
  if (sandbox && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    navigate(position[0] < 25 ? [48, 13] : [1, 8]);
  }
};
modes.forEach((button, i) => (button.onclick = () => setMode(Boolean(i))));
play.onclick = () => {
  if (!sandbox && seconds === end) {
    seconds = 0;
    draw();
  }
  if (sandbox && !path.length) navigate(position[0] < 25 ? [48, 13] : [1, 8]);
  else setPlaying(!running);
};
rate.onclick = () => {
  speed = speed === 4 ? 1 : speed * 2;
  rate.textContent = speed + '×';
};
root.querySelector('.reset').onclick = reset;
slider.oninput = () => {
  setPlaying(false);
  seconds = Number(slider.value);
  draw();
};
reduced.addEventListener('change', () => {
  if (reduced.matches) setPlaying(false);
});
// The SVG map works immediately, including while the optional WebGL layer loads.
const preload = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return;
  preload.disconnect();
  try {
    const { createVessel } = await import('./vessel.js');
    renderVessel = createVessel(map);
    draw();
  } catch (error) {
    console.warn('Using the SVG boat.', error);
  }
}, { rootMargin: '400px' });
preload.observe(root);
const refresh = () => setPlaying(running);
const visibility = new MutationObserver(refresh);
visibility.observe(root, { attributeFilter: ['inert'] });
visibility.observe(film, { attributeFilter: ['open'] });
document.addEventListener('visibilitychange', refresh);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  refresh();
}).observe(root);
root.querySelector('.fallback').hidden = true;
root.querySelector('.sim-ui').hidden = false;
reset();
// Start paused previews at the first crossing.
if (reduced.matches) {
  seconds = 14;
  draw();
}
