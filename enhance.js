(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
$$('.intro-screen>*,.hero-content>*').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

/* ================= MUSIK LATAR =================
   Prioritas 1: file music/lagu.mp3 (taruh lagu pilihan Anda di sana).
   Prioritas 2: musik romantis ala music-box yang dibuat langsung oleh browser. */
const FILE = 'music/lagu.mp3';
const f = m => 440 * 2 ** ((m - 69) / 12);
const BEAT = 60 / 56;                                   // tempo pelan & anggun
const BASS = [50,45,47,42,43,50,43,45];                 // D A Bm F#m G D G A  (progresi Canon in D)
const TRI = [[62,66,69],[61,64,69],[62,66,71],[61,66,69],[62,67,71],[62,66,69],[62,67,71],[61,64,69]];
const MEL1 = [78,76,74,73,71,69,71,73];
const MEL2 = [[78,81],[76,81],[74,78],[73,78],[71,74],[74,78],[71,74],[73,76]];
let ctx, master, timer, next = 0, bar = 0, audio, mode = '', playing = false, wasPlaying = false;

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor(), verb = ctx.createConvolver(), wet = ctx.createGain();
  const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.5; }
  verb.buffer = buf; wet.gain.value = .6;
  master.connect(comp); master.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ctx.destination);
}
function note(t, m, v, d, pan = 0) {                     // piano lembut
  const f0 = f(m), o = ctx.createGain(), lp = ctx.createBiquadFilter(), p = ctx.createStereoPanner();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f0 * 10), t); lp.frequency.exponentialRampToValueAtTime(f0 * 2 + 300, t + d);
  o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(v, t + .008); o.gain.exponentialRampToValueAtTime(.0001, t + d);
  p.pan.value = pan; lp.connect(o); o.connect(p); p.connect(master);
  [[1,'triangle',1],[2,'sine',.35],[3,'sine',.12],[4,'sine',.05]].forEach(([k, ty, a]) => {
    const s = ctx.createOscillator(), h = ctx.createGain(); s.type = ty; s.frequency.value = f0 * k * (k > 1 ? 1.0004 : 1);
    h.gain.value = a; s.connect(h); h.connect(lp); s.start(t); s.stop(t + d + .1);
  });
}
function str(t, m, d, v) {                               // pad string hangat
  const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1100;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.6); g.gain.setValueAtTime(v, t + d - .3); g.gain.linearRampToValueAtTime(0, t + d + 1.8);
  lp.connect(g); g.connect(master);
  [-9, 0, 9].forEach(c => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f(m); o.detune.value = c; o.connect(lp); o.start(t); o.stop(t + d + 1.9); });
}
function sched() {
  while (next < ctx.currentTime + 1.5) {
    const t = next, i = bar % 8, cy = (bar / 8 | 0) % 4, T = TRI[i], C = 2 * BEAT;
    note(t, BASS[i], .32, C * 1.7, -.1);
    if (cy > 0) T.forEach(m => str(t, m - 12, C, .018));
    (cy === 3 ? [0, 2] : [0, 1, 2, 1]).forEach((k, j, a) => note(t + j * C / a.length, T[k], .06, 1.7, -.25));
    if (cy === 1) MEL2[i].forEach((m, k) => note(t + k * BEAT, m, .15, BEAT * 2.2, .15));
    else if (cy === 3) { if (i % 2 === 0) note(t, MEL1[i], .1, C * 1.8, .15); }
    else { note(t, MEL1[i], .16, C * 1.9, .15); if (cy === 2) note(t, MEL1[i] + 12, .05, C * 1.5, .3); }
    next += C; bar++;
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
const YT_ID = 'TYfseiejU2s';                              // musik latar dari formulir
let yt, ytReady = false, ytState = -1, gen = 0;
(function loadYT() {
  const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  window.onYouTubeIframeAPIReady = () => {
    const d = document.createElement('div'); d.id = 'ytp'; d.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px';
    document.body.appendChild(d);
    yt = new YT.Player('ytp', { videoId: YT_ID, playerVars: { loop: 1, playlist: YT_ID, playsinline: 1, controls: 0 },
      events: { onReady: () => { ytReady = true; }, onStateChange: e => { ytState = e.data; }, onError: () => { ytReady = false; } } });
  };
})();
async function play() {
  const my = ++gen; playing = true; ui();
  if (mode !== 'file') { if (!ctx) setup(); ctx.resume(); }          // siapkan audio dalam gesture klik
  if (mode === '' || mode === 'file') {                              // 1) file music/lagu.mp3
    audio = audio || Object.assign(new Audio(FILE), { loop: true, volume: .7 });
    try { await audio.play(); mode = 'file'; if (ctx) { ctx.close(); ctx = null; } if (!playing) audio.pause(); return; }
    catch (e) { if (e.name === 'NotAllowedError') return; mode = 'nofile'; }
  }
  if (mode !== 'synth' && ytReady) {                                 // 2) YouTube; jika gagal -> 3) musik bawaan
    mode = 'yt'; yt.setVolume(70); yt.playVideo();
    setTimeout(() => { if (gen === my && playing && ytState !== 1 && ytState !== 3) { yt.pauseVideo(); mode = 'synth'; synthOn(); } }, 2800);
    return;
  }
  if (playing) synthOn();
}
function stop() { playing = false; ui(); mode === 'file' ? audio.pause() : mode === 'yt' ? yt.pauseVideo() : synthOff(); }

const btn = document.createElement('button');
btn.className = 'music-btn'; btn.setAttribute('aria-label', 'Putar atau jeda musik');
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
const cols = ['#f3c9cf', '#ebb7c0', '#f4dfc6', '#e6c88e'];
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
$('#openInvitation').addEventListener('click', () => { burst(80); if (!playing) play(); });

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

/* ================= ORNAMEN SUDUT ================= */
const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><g fill='none' stroke='#e9c98a' stroke-width='1.6' stroke-linecap='round'><path d='M0 12C70 12 118 46 134 104S168 174 200 186'/><path d='M0 40C40 42 72 64 82 98'/></g><g fill='#c9a0a8' opacity='.75'><ellipse cx='100' cy='60' rx='12' ry='5' transform='rotate(35 100 60)'/><ellipse cx='150' cy='140' rx='12' ry='5' transform='rotate(70 150 140)'/><ellipse cx='30' cy='22' rx='11' ry='4.5' transform='rotate(18 30 22)'/></g><g fill='#e9a9b6'><circle cx='134' cy='104' r='9'/><circle cx='82' cy='98' r='7'/><circle cx='60' cy='38' r='6'/></g><g fill='#e9c98a'><circle cx='134' cy='104' r='3'/><circle cx='82' cy='98' r='2.5'/><circle cx='60' cy='38' r='2'/></g></svg>`;
document.documentElement.style.setProperty('--orn', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
['tl', 'tr', 'bl', 'br'].forEach(p => { const d = document.createElement('div'); d.className = 'orn ' + p; document.body.appendChild(d); });

/* ================= NAVIGASI BAWAH ================= */
['.couple-section', '.gallery-section', '.rsvp-section'].forEach((s, i) => { const e = $(s); if (e) e.id = ['mempelai', 'galeri', 'rsvp'][i]; });
const nav = document.createElement('nav'); nav.className = 'bnav hidden';
nav.innerHTML = [['home','⌂','Home'],['mempelai','♥','Mempelai'],['event','✦','Acara'],['galeri','❀','Galeri'],['rsvp','✉','RSVP']]
  .map(([id, ic, t]) => `<a href="#${id}"><b>${ic}</b>${t}</a>`).join('');
document.body.appendChild(nav);
addEventListener('scroll', () => {
  let cur = 'home'; ['home','mempelai','event','galeri','rsvp'].forEach(id => { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * .5) cur = id; });
  $$('.bnav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
}, { passive: true });

/* ================= PINTU PEMBUKA ================= */
window.revealInvitation = go => {
  const show = () => { go(); nav.classList.remove('hidden'); };
  if (RM) return show();
  const d = document.createElement('div'); d.className = 'gate';
  d.innerHTML = '<i></i><i></i><b>F<span>&</span>J</b>'; document.body.appendChild(d);
  setTimeout(() => { show(); d.classList.add('open'); }, 750);
  setTimeout(() => d.remove(), 2700);
};

/* ================= TOMBOL KALENDER ================= */
const fmt = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const st = new Date(weddingData.dateISO), en = new Date(+st + 3 * 36e5), ml = $('#mapLink');
if (ml) { const a = document.createElement('a'); a.className = 'cal-btn'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Simpan ke Kalender ＋';
  a.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(`The Wedding of ${weddingData.bride} & ${weddingData.groom}`) + `&dates=${fmt(st)}/${fmt(en)}&location=` + encodeURIComponent(weddingData.location);
  ml.after(document.createElement('br'), a); }

/* ================= MUSIK LANGSUNG SAAT WEB DIBUKA =================
   Coba putar otomatis. Jika browser memblokir (aturan Chrome/Safari), musik mulai
   pada sentuhan/klik pertama di mana saja pada halaman. */
const EV = ['pointerdown', 'touchend', 'click', 'keydown'];
let hint;
function unlock(e) {
  if (e.target.closest && e.target.closest('.music-btn')) return;
  EV.forEach(n => removeEventListener(n, unlock, true));
  if (hint) hint.remove();
  if (!playing) play();
}
(async function autoStart() {
  await play(); await new Promise(r => setTimeout(r, mode === 'yt' ? 1800 : 300));
  if (mode === 'file' ? !audio.paused : mode === 'yt' ? ytState === 1 : (ctx && ctx.state === 'running')) return;
  if (mode === 'yt') yt.pauseVideo();
  playing = false; ui(); clearInterval(timer); timer = null; if (ctx) { ctx.close(); ctx = null; }
  EV.forEach(n => addEventListener(n, unlock, true));
})();

/* ================= KETUK DI MANA SAJA UNTUK MEMBUKA ================= */
const intro = $('#intro'), openBtn = $('#openInvitation');
const tap = document.createElement('div'); tap.className = 'music-hint'; tap.textContent = '✦ Ketuk di mana saja untuk membuka undangan ♪'; intro.appendChild(tap);
intro.style.cursor = 'pointer';
intro.addEventListener('pointerdown', e => {
  const r = document.createElement('span'); r.className = 'ripple'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
  document.body.appendChild(r); setTimeout(() => r.remove(), 900);
});
intro.addEventListener('click', e => { if (!e.target.closest('#openInvitation') && !openBtn.dataset.done) { openBtn.dataset.done = 1; openBtn.click(); } });
openBtn.addEventListener('click', () => { openBtn.dataset.done = 1; });
})();
