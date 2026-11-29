(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
$$('.intro-screen>*,.hero-content>*').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

/* ================= MUSIK LATAR =================
   Prioritas 1: file music/lagu.mp3 (taruh lagu pilihan Anda di sana).
   Prioritas 2: musik romantis ala music-box yang dibuat langsung oleh browser. */
const FILE = 'music/lagu.mp3';
const f = m => 440 * 2 ** ((m - 69) / 12);
const BEAT = 60 / 68;
const CH = [[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]];            // C - Am - F - G
const ME = [[[0,76,1.5],[1.5,79,.5],[2,76,1],[3,74,1]], [[0,72,1.5],[1.5,76,.5],[2,81,1.5],[3.5,79,.5]],
            [[0,77,1.5],[1.5,76,.5],[2,72,1],[3,74,1]], [[0,74,1],[1,71,1],[2,79,2]]];
let ctx, master, timer, next = 0, bar = 0, audio, mode = '', playing = false, wasPlaying = false;

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor(), verb = ctx.createConvolver(), wet = ctx.createGain();
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.5; }
  verb.buffer = buf; wet.gain.value = .6;
  master.connect(comp); master.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ctx.destination);
}
function pluck(t, m, v, d) {
  [[1,'sine',1],[2,'sine',.25],[3,'triangle',.08]].forEach(([k, ty, a]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = ty; o.frequency.value = f(m) * k;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + d / Math.sqrt(k));
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .1);
  });
}
function pad(t, m, d, v) {
  [-6, 6].forEach(c => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f(m); o.detune.value = c;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.2);
    g.gain.setValueAtTime(v, t + d - .2); g.gain.linearRampToValueAtTime(0, t + d + 1.5);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 1.6);
  });
}
function sched() {
  while (next < ctx.currentTime + 1.5) {
    const t = next, c = CH[bar % 4];
    c.forEach((m, i) => pad(t, m, 4 * BEAT, i ? .03 : .05));
    pluck(t, c[0], .24, 3); pluck(t + 2 * BEAT, c[0] + 12, .1, 2);
    [1,2,3,2,1,2,3,2].forEach((k, i) => pluck(t + i * BEAT / 2, c[k], .07, 1.4));
    ME[bar % 4].forEach(([b, m, d]) => pluck(t + b * BEAT, m, .17, 2.6));
    next += 4 * BEAT; bar++;
  }
}
function synthOn() {
  if (!ctx) setup(); ctx.resume();
  if (!timer) { next = ctx.currentTime + .1; bar = 0; sched(); timer = setInterval(sched, 300); }
  master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(.85, ctx.currentTime, 1.2);
}
function synthOff() {
  if (!ctx) return;
  master.gain.setTargetAtTime(0, ctx.currentTime, .4);
  setTimeout(() => { if (!playing && ctx) { clearInterval(timer); timer = null; ctx.close(); ctx = null; } }, 2200);
}
async function play() {
  playing = true; ui();
  if (mode !== 'file') { if (!ctx) setup(); ctx.resume(); }          // buka audio di dalam gesture klik
  if (mode !== 'synth') {
    audio = audio || Object.assign(new Audio(FILE), { loop: true, volume: .7 });
    try { await audio.play(); mode = 'file'; if (ctx) { ctx.close(); ctx = null; } if (!playing) audio.pause(); return; }
    catch (e) { mode = 'synth'; }
  }
  if (playing) synthOn();
}
function stop() { playing = false; ui(); mode === 'file' ? audio.pause() : synthOff(); }

const btn = document.createElement('button');
btn.className = 'music-btn hidden'; btn.setAttribute('aria-label', 'Putar atau jeda musik');
btn.innerHTML = '<span class="disc">♪</span><span class="eq"><i></i><i></i><i></i><i></i></span>';
document.body.appendChild(btn);
const ui = () => btn.classList.toggle('on', playing);
btn.onclick = () => playing ? stop() : play();
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) { wasPlaying = true; stop(); }
  else if (!document.hidden && wasPlaying) { wasPlaying = false; play(); }
});

/* ================= KELOPAK BUNGA ================= */
let P = [], W, H, g;
const cols = ['#f4c6cc', '#e9a9b6', '#f8dfe0', '#e9c98a'];
const mk = (x, y, b) => ({ x, y, b: !!b, r: 6 + Math.random() * 9, a: Math.random() * 6.28, va: (Math.random() - .5) * .04, s: Math.random() * 6.28,
  vx: b ? (Math.random() - .5) * 9 : (Math.random() - .3) * .8, vy: b ? -Math.random() * 9 - 2 : .6 + Math.random() * 1.1,
  c: cols[Math.random() * 4 | 0], o: .55 + Math.random() * .4 });
if (!RM) {
  const cv = document.createElement('canvas'); cv.className = 'petals'; document.body.appendChild(cv); g = cv.getContext('2d');
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; size(); addEventListener('resize', size);
  for (let i = 0, n = Math.min(34, Math.max(14, innerWidth / 45 | 0)); i < n; i++) P.push(mk(Math.random() * W, Math.random() * H));
  (function loop() {
    g.clearRect(0, 0, W, H);
    P = P.filter(p => !(p.b && p.y > H + 30));
    P.forEach(p => {
      p.s += .03; p.a += p.va; p.x += p.vx + (p.b ? 0 : Math.sin(p.s) * .6);
      if (p.b) { p.vy += .12; p.vx *= .99; p.vy *= .985; }
      p.y += p.vy;
      if (!p.b) { if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; } if (p.x > W + 20) p.x = -20; if (p.x < -20) p.x = W + 20; }
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.abs(Math.cos(p.s)) * .7 + .3);
      g.globalAlpha = p.o; g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.r);
      g.bezierCurveTo(p.r, -p.r * .6, p.r * .8, p.r * .7, 0, p.r); g.bezierCurveTo(-p.r * .8, p.r * .7, -p.r, -p.r * .6, 0, -p.r);
      g.fill(); g.restore();
    });
    requestAnimationFrame(loop);
  })();
}
const burst = (n) => { if (!RM) for (let i = 0; i < n; i++) P.push(mk(innerWidth / 2, innerHeight / 2, 1)); };

/* ================= TOMBOL BUKA UNDANGAN ================= */
$('#openInvitation').addEventListener('click', () => { btn.classList.remove('hidden'); burst(80); play(); });

/* ================= REVEAL SAAT SCROLL ================= */
if (!RM) {
  const R = [['.quote-section>*','up'],['.couple-section>*:not(.couple-grid)','up'],['.person-card:first-child','left'],['.person-card:last-child','right'],
    ['.ampersand','zoom'],['.event-section>*:not(.countdown)','up'],['.countdown div','zoom'],['.gallery-section>*:not(.gallery-grid)','up'],
    ['.gallery-placeholder','zoom'],['.rsvp-section>*','up'],['.closing-section>*','up']];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  R.forEach(([sel, v]) => $$(sel).forEach((el, i) => { el.classList.add('rv', v); el.style.setProperty('--d', i * .12 + 's'); io.observe(el); }));
}

/* ================= PROGRESS BAR & DETIK COUNTDOWN ================= */
const bar_ = document.createElement('div'); bar_.className = 'progress'; document.body.appendChild(bar_);
addEventListener('scroll', () => { bar_.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; }, { passive: true });
const sec = $('#seconds');
setInterval(() => { sec.classList.remove('tick'); void sec.offsetWidth; sec.classList.add('tick'); }, 1000);
})();
