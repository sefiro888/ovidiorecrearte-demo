/* ==========================================================================
   Intro de entrada · "Piensa, crea, vive…" · versión 3D
   Se carga en <head> (sin defer) para tapar la web antes del primer pintado.

   Guion (≈ 7 s, se puede saltar con el botón o con Esc):
     1. "Piensa,"  miles de chispas llegan en espiral, como ideas que se juntan  · 01 La idea
     2. "crea,"    una varita con estrella dorada la escribe                     · 02 El diseño
     3. "vive..."  estalla desde un punto y cae en su sitio                      · 03 El momento
     4. Las tres palabras se deshacen y forman el logo, con destello dorado.
     5. Un círculo de luz dorada se abre desde el logo y aparece la web.

   - Sale una vez por sesión del navegador (sessionStorage).
   - No sale a quien tiene activado "reducir movimiento".
   - Forzarla:  ?intro=si      Quitarla:  ?intro=no
   - Revisar un instante concreto (solo pruebas):  ?intro=si&introT=3.5
   ========================================================================== */
(() => {
  'use strict';
  const html = document.documentElement;
  const params = new URLSearchParams(location.search);
  const pedida = params.get('intro');
  const congelar = parseFloat(params.get('introT'));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visto = false;
  try { visto = sessionStorage.getItem('intro3d-vista') === '1'; } catch (e) {}

  if (pedida === 'no') return;
  const forzada = pedida !== null;
  if (!forzada && (quieto || visto)) return;
  try { sessionStorage.setItem('intro3d-vista', '1'); } catch (e) {}
  html.classList.add('intro-on', 'intro-sin-telon');

  // Paleta de la versión 3D
  const GRAD = [[0, '#c79bf2'], [.4, '#ff8fc4'], [.75, '#f8a838'], [1, '#f4d488']];
  const ORO = '#d9a441', ORO2 = '#f4d488';
  const SERIF = 'Fraunces, Georgia, serif', SANS = '"Plus Jakarta Sans", system-ui, sans-serif';
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const azar = (a, b) => a + Math.random() * (b - a);
  const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const aHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v / 24) * 24)).toString(16).padStart(2, '0')).join('');
  const GRAD_RGB = GRAD.map(([p, h]) => [p, hexRgb(h)]);
  function colorGrad(u) {   // color del degradado del titular en la posición u (0–1)
    u = Math.max(0, Math.min(1, u));
    for (let i = 1; i < GRAD_RGB.length; i++) if (u <= GRAD_RGB[i][0]) {
      const [p0, a] = GRAD_RGB[i - 1], [p1, b] = GRAD_RGB[i], k = (u - p0) / (p1 - p0);
      return aHex(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
    }
    return GRAD[GRAD.length - 1][1];
  }

  let capa = null, acabada = false, raf = 0;

  // Vídeo del héroe: quieto durante la intro y desde el segundo 0 al abrirse la web
  let videos = [], videoArrancado = false;
  function pararVideos() {
    videos = Array.from(document.querySelectorAll('.hero video'));
    videos.forEach(v => { v.autoplay = false; v.removeAttribute('autoplay'); v.pause(); try { v.currentTime = 0; } catch (e) {} });
  }
  function arrancarVideo() {
    if (videoArrancado) return; videoArrancado = true;
    const v = videos.find(x => x.classList.contains('on')) || videos[0];
    if (v) { try { v.currentTime = 0; } catch (e) {} v.play().catch(() => {}); }
  }
  const teclas = e => { if (e.key === 'Escape') { e.preventDefault(); terminar(true); } };
  function terminar(rapido) {
    if (acabada) return;
    acabada = true; cancelAnimationFrame(raf);
    arrancarVideo();
    const quitar = () => {
      if (capa) capa.remove(); html.classList.remove('intro-on', 'intro-lista'); document.removeEventListener('keydown', teclas);
      window.__introFin = true; window.dispatchEvent(new Event('intro-fin'));   // b.js empieza a contar el cambio de vídeos y palabras
    };
    if (capa && rapido) { capa.classList.add('rapido'); setTimeout(quitar, 420); } else quitar();
  }

  async function intro() {
    pararVideos();
    const n = document.createElement('div');
    n.className = 'intro3d'; n.setAttribute('aria-hidden', 'true');
    n.innerHTML = `<div class="i3-aurora"></div><canvas class="i3-cielo"></canvas><canvas class="i3-magia"></canvas><div class="i3-grano"></div><div class="i3-vineta"></div>
      <p class="i3-pill"><i></i>Estudio de celebraciones · Gran Canaria</p>
      <p class="i3-pie">Cada celebración empieza con una idea y termina en un recuerdo.</p>
      <button class="i3-saltar" type="button" aria-label="Saltar la intro y entrar en la web">Saltar intro <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l7 7-7 7M13 5l7 7-7 7"/></svg></button>`;
    capa = n;
    document.body.appendChild(n);
    html.classList.add('intro-lista');
    n.querySelector('.i3-saltar').addEventListener('click', () => terminar(true));
    document.addEventListener('keydown', teclas);
    if (isNaN(congelar)) setTimeout(() => terminar(true), 13000);   // red de seguridad

    const pill = n.querySelector('.i3-pill'), pie = n.querySelector('.i3-pie');
    const W = innerWidth, H = innerHeight, movil = W < 720;
    const MAX = movil ? 1500 : 2900;
    function lienzo(c) { const ctx = c.getContext('2d'); c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); return ctx; }
    const cc = lienzo(n.querySelector('.i3-cielo')), ctx = lienzo(n.querySelector('.i3-magia'));

    // Polvo dorado y estrellas que titilan
    const estrellas = Array.from({ length: movil ? 80 : 160 }, () => ({ x: azar(0, W), y: azar(0, H), r: azar(.3, 1.3), f: azar(0, 6.28), v: azar(.6, 2), oro: Math.random() < .35 }));
    const polvo = Array.from({ length: movil ? 30 : 60 }, () => ({ x: azar(0, W), y: azar(0, H), r: azar(.6, 1.8), vy: azar(-.25, -.08), vx: azar(-.08, .08), f: azar(0, 6.28) }));

    // Fuentes listas antes de medir las letras
    try { await Promise.race([Promise.all([document.fonts.load(`350 100px ${SERIF}`), document.fonts.load(`600 20px ${SANS}`), document.fonts.load(`italic 400 20px ${SERIF}`)]), espera(1500)]); } catch (e) {}
    if (acabada) return;

    // --- Maquetación: igual que el titular (escalonado 0 · .62em · 1.24em)
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const oc = off.getContext('2d', { willReadFrequently: true });
    const PAL = [
      { txt: 'Piensa,', sangria: 0, nota: ['01', 'La idea'] },
      { txt: 'crea,', sangria: .62, nota: ['02', 'El diseño'] },
      { txt: 'vive...', sangria: 1.24, nota: ['03', 'El momento'] }
    ];
    const fuente = s => `350 ${s}px ${SERIF}`;
    let fs = 100; oc.font = fuente(fs);
    const ancho = Math.max(...PAL.map(p => oc.measureText(p.txt).width + p.sangria * fs));
    const LINEA = .9;
    fs = Math.min(W * (movil ? .86 : .6) / (ancho / fs), H * .6 / (3 * LINEA), 230);
    oc.font = fuente(fs);
    const anchoReal = Math.max(...PAL.map(p => oc.measureText(p.txt).width + p.sangria * fs));
    const x0 = (W - anchoReal) / 2 - (movil ? 0 : fs * .25), y0 = (H - 3 * LINEA * fs) / 2;
    PAL.forEach((p, i) => { p.x = x0 + p.sangria * fs; p.y = y0 + (i + .8) * LINEA * fs; p.w = oc.measureText(p.txt).width; });
    const bloque = { x: x0, w: anchoReal };
    const uDe = x => (x - bloque.x) / bloque.w;

    function muestrear(dibujar, paso) {
      oc.clearRect(0, 0, W, H); dibujar(oc);
      const d = oc.getImageData(0, 0, W, H).data, pts = [];
      for (let y = 0; y < H; y += paso) for (let x = 0; x < W; x += paso) {
        const k = (y * W + x) * 4;
        if (d[k + 3] > 120) pts.push({ x: x + azar(-.4, .4), y: y + azar(-.4, .4), r: d[k], g: d[k + 1], b: d[k + 2] });
      }
      return pts;
    }
    let paso = Math.max(2, Math.round(fs / 42)), grupos;
    for (let i = 0; i < 6; i++) {
      grupos = PAL.map(p => muestrear(c => { c.font = fuente(fs); c.fillStyle = '#fff'; c.fillText(p.txt, p.x, p.y); }, paso));
      if (grupos.reduce((s, g) => s + g.length, 0) <= MAX) break;
      paso++;
    }

    // Destino final: el logo claro de la web, con sus colores
    const logo = new Image(); logo.src = 'logo-claro.png';
    try { await Promise.race([logo.decode(), espera(1200)]); } catch (e) {}
    if (acabada) return;
    const lw = Math.min(W * (movil ? .84 : .5), 600), lh = lw * 438 / 900;
    const lx = (W - lw) / 2, ly = (H - lh) / 2 - H * .04;
    pie.style.top = (ly + lh + Math.max(18, H * .03)) + 'px';
    let puntosLogo = [];
    try {
      if (logo.complete && logo.naturalWidth) {
        let pl = Math.max(2, Math.round(lw / 150));
        for (let i = 0; i < 5; i++) { puntosLogo = muestrear(c => c.drawImage(logo, lx, ly, lw, lh), pl); if (puntosLogo.length <= MAX) break; pl++; }
      }
    } catch (e) { puntosLogo = []; }   // abierta como archivo suelto: sin acceso a los píxeles
    const hayLogo = puntosLogo.length > 50;
    if (!hayLogo) puntosLogo = muestrear(c => { c.beginPath(); estrella(c, W / 2, H / 2, Math.min(W, H) * .2); c.fillStyle = ORO2; c.fill(); }, 4);

    // --- Sprites de brillo -------------------------------------------------
    const sprites = new Map();
    function sprite(hex) {
      let s = sprites.get(hex); if (s) return s;
      s = document.createElement('canvas'); const T = 32; s.width = s.height = T;
      const c = s.getContext('2d'), g = c.createRadialGradient(T / 2, T / 2, 0, T / 2, T / 2, T / 2);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.2, hex); g.addColorStop(.5, hex + '50'); g.addColorStop(1, hex + '00');
      c.fillStyle = g; c.fillRect(0, 0, T, T); sprites.set(hex, s); return s;
    }
    function estrella(c, cx, cy, R, giro = 0) {   // la estrella de 5 puntas de la web
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + giro + i * Math.PI / 5, r = i % 2 ? R * .42 : R; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      c.closePath();
    }

    // --- Partículas: cada una viaja por una curva con su retraso ------------
    const parts = [], chispas = [];
    const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
    const easeIO = t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const viaje = (p, ax, ay, cx, cy, bx, by, t0, dur, curva) => Object.assign(p, { ax, ay, cx, cy, bx, by, t0, dur, curva: curva || ease });
    function pos(p, t) {
      const u = p.curva((t - p.t0) / p.dur), v = 1 - u;
      return [v * v * p.ax + 2 * v * u * p.cx + u * u * p.bx, v * v * p.ay + 2 * v * u * p.cy + u * u * p.by, u];
    }
    const tonoDe = x => Math.random() < .14 ? (Math.random() < .5 ? '#ffffff' : ORO2) : colorGrad(uDe(x) + azar(-.04, .04));

    const T = { a: .3, b: 1.45, c: 2.6, solido: [1.85, 2.9, 3.6], logo: 4.3, nitido: 5.45, iris: 6.15, fin: 7.05 };

    // 1 · "Piensa,": ideas sueltas que se juntan en espiral
    const pA = PAL[0], cA = [pA.x + pA.w / 2, pA.y - fs * .32];
    grupos[0].forEach(d => {
      const ang = Math.atan2(d.y - cA[1], d.x - cA[0]) + Math.PI / 2, rad = azar(.6, 1.5) * Math.max(W, H) * .5;
      const p = { tono: tonoDe(d.x), s: azar(.7, 1.35), f: azar(0, 6.28), g: 0 };
      viaje(p, cA[0] + Math.cos(ang * 1.7) * rad, cA[1] + Math.sin(ang * 1.7) * rad, d.x + Math.cos(ang) * fs * 1.3, d.y + Math.sin(ang) * fs * 1.3, d.x, d.y, T.a + azar(0, .55), azar(.8, 1.1));
      parts.push(p);
    });
    // 2 · "crea,": la escribe una varita
    const pB = PAL[1], DUR_V = 1.0;
    const varitaEn = u => [pB.x - fs * .2 + u * (pB.w + fs * .4), pB.y - fs * .34 + Math.sin(u * Math.PI * 3) * fs * .26];
    grupos[1].forEach(d => {
      const u = Math.max(0, Math.min(1, (d.x - pB.x) / pB.w)), [vx, vy] = varitaEn(u);
      const p = { tono: tonoDe(d.x), s: azar(.7, 1.35), f: azar(0, 6.28), g: 1 };
      viaje(p, vx, vy, (vx + d.x) / 2 + azar(-1, 1) * fs * .3, (vy + d.y) / 2 - fs * azar(.1, .4), d.x, d.y, T.b + u * DUR_V + azar(-.03, .06), azar(.35, .55));
      parts.push(p);
    });
    // 3 · "vive...": estalla y cae en su sitio
    const pC = PAL[2], cC = [pC.x + pC.w * .45, pC.y - fs * .3];
    grupos[2].forEach(d => {
      const dx = d.x - cC[0], dy = d.y - cC[1], k = azar(1.25, 1.9);
      const p = { tono: tonoDe(d.x), s: azar(.7, 1.35), f: azar(0, 6.28), g: 2 };
      viaje(p, cC[0], cC[1], cC[0] + dx * k + azar(-1, 1) * fs * .4, cC[1] + dy * k + azar(-1, 1) * fs * .4, d.x, d.y, T.c + azar(0, .12), azar(.7, .95));
      parts.push(p);
    });
    parts.forEach(p => { p.tx = p.bx; p.ty = p.by; });

    // 4 · Todas forman el logo (barrido de izquierda a derecha)
    function haciaLogo(t) {
      const destinos = puntosLogo.slice().sort((a, b) => a.x - b.x), base = parts.length;
      for (let k = base; k < destinos.length; k++) {   // faltan: nacen de otras
        const m = parts[(Math.random() * base) | 0];
        parts.push(viaje({ tono: m.tono, s: azar(.6, 1.1), f: azar(0, 6.28), g: m.g, nueva: true, tx: m.tx, ty: m.ty }, m.tx, m.ty, m.tx, m.ty, m.tx, m.ty, 0, 1));
      }
      const extra = Math.max(0, parts.length - destinos.length);   // sobran: salen volando y se apagan
      parts.slice().sort(() => Math.random() - .5).forEach((p, i) => { p.sobra = i < extra; });
      parts.forEach(p => {
        const [x, y] = p.nueva ? [p.tx, p.ty] : pos(p, t);
        p.fase = 'logo'; p.x0 = x; p.y0 = y;
        if (p.sobra) viaje(p, x, y, x + azar(-1, 1) * 200, y - azar(80, 260), x + azar(-1, 1) * W * .7, y + azar(-1, 1) * H * .7, t + azar(0, .25), azar(.8, 1.2));
      });
      const orden = parts.filter(p => !p.sobra).sort((a, b) => a.tx - b.tx), cx = W / 2, cy = H / 2, giro = Math.min(W, H) * .3;
      orden.forEach((p, i) => {
        const d = destinos[i], ang = Math.atan2(p.y0 - cy, p.x0 - cx) + 1.2;
        p.de = hexRgb(p.tono); p.a = [d.r, d.g, d.b];
        viaje(p, p.x0, p.y0, (p.x0 + d.x) / 2 + Math.cos(ang) * giro, (p.y0 + d.y) / 2 + Math.sin(ang) * giro, d.x, d.y, t + (i / orden.length) * .45 + azar(0, .12), azar(.75, 1), easeIO);
        p.tx = d.x; p.ty = d.y;
      });
    }
    function chisporroteo(x, y, cuantas, fuerza) {
      for (let i = 0; i < cuantas; i++) {
        const a = azar(0, 6.28), v = azar(.4, 1) * fuerza;
        chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, vida: 1, dec: azar(.012, .026), tono: Math.random() < .5 ? ORO2 : colorGrad(Math.random()), s: azar(4, 10), est: Math.random() < .25 });
      }
    }

    // --- Bucle --------------------------------------------------------------
    const t0 = performance.now(), centro = [W / 2, ly + lh / 2];
    let hechoLogo = false, destello = 0;
    const estallidos = [false, false, false], rastro = [];
    const gradTexto = () => { const g = ctx.createLinearGradient(bloque.x, 0, bloque.x + bloque.w, 0); GRAD.forEach(([p, h]) => g.addColorStop(p, h)); return g; };

    function frame(ahora) {
      const t = isNaN(congelar) ? (ahora - t0) / 1000 : congelar;

      // cielo: estrellas y polvo dorado
      cc.clearRect(0, 0, W, H);
      estrellas.forEach(s => { cc.globalAlpha = .2 + .6 * (.5 + .5 * Math.sin(s.f + t * s.v)); cc.fillStyle = s.oro ? ORO2 : '#fff'; cc.beginPath(); cc.arc(s.x, s.y, s.r, 0, 6.28); cc.fill(); });
      polvo.forEach(m => {
        m.x += m.vx; m.y += m.vy; if (m.y < -5) { m.y = H + 5; m.x = azar(0, W); }
        cc.globalAlpha = .25 + .3 * Math.sin(m.f + t * 2); cc.fillStyle = ORO; cc.beginPath(); cc.arc(m.x, m.y, m.r, 0, 6.28); cc.fill();
      });
      cc.globalAlpha = 1;

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      // varita (2): estela dorada
      const uV = (t - T.b) / DUR_V, varita = uV > -.15 && uV < 1.2;
      let vx = 0, vy = 0;
      if (varita) {
        [vx, vy] = varitaEn(Math.max(0, Math.min(1, uV)));
        rastro.push([vx, vy, 1]);
        if (Math.random() < .85) chispas.push({ x: vx, y: vy, vx: azar(-1.4, 1.4), vy: azar(-1, 2), vida: 1, dec: azar(.02, .04), tono: Math.random() < .6 ? ORO2 : '#ffffff', s: azar(4, 9) });
      }
      for (let i = rastro.length - 1; i >= 0; i--) if ((rastro[i][2] -= .045) <= 0) rastro.splice(i, 1);
      ctx.lineCap = 'round';
      for (let i = 1; i < rastro.length; i++) {
        const a = rastro[i - 1], b = rastro[i];
        ctx.strokeStyle = `rgba(244,212,136,${b[2] * .5})`; ctx.lineWidth = 1 + b[2] * 4.5;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }

      // estallido de chispas al completar cada palabra
      [[T.a + 1.3, cA, 26, 5], [T.b + DUR_V + .3, [pB.x + pB.w, pB.y - fs * .4], 26, 5], [T.c + .1, cC, 70, 11]].forEach(([tt, c, k, f], i) => {
        if (!estallidos[i] && t > tt) { estallidos[i] = true; chisporroteo(c[0], c[1], k, f); }
      });
      if (!hechoLogo && t > T.logo) { hechoLogo = true; haciaLogo(T.logo); pill.classList.add('fuera'); }

      // texto nítido con el degradado del titular + etiqueta 01 / 02 / 03
      ctx.globalCompositeOperation = 'source-over';
      const sale = Math.max(0, Math.min(1, (t - T.logo + .1) / .35));
      PAL.forEach((p, i) => {
        const entra = Math.max(0, Math.min(1, (t - T.solido[i]) / .55)), a = entra * (1 - sale);
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.font = fuente(fs);
        ctx.shadowColor = 'rgba(248,168,56,.4)'; ctx.shadowBlur = fs * .22; ctx.fillStyle = gradTexto(); ctx.fillText(p.txt, p.x, p.y);
        ctx.shadowBlur = 0; ctx.fillText(p.txt, p.x, p.y);
        // etiqueta: línea dorada + número + nombre (si cabe a la derecha)
        const nx = p.x + p.w + fs * .16, ny = p.y - fs * .3, fsN = Math.max(10, fs * .085);
        ctx.font = `600 ${fsN}px ${SANS}`;
        if ('letterSpacing' in ctx) ctx.letterSpacing = (fsN * .18) + 'px';
        const txtN = p.nota[1].toUpperCase(), anchoN = fsN * 2.4 + ctx.measureText(txtN).width;
        if (nx + fs * .24 + anchoN < W - 12) {
          const k = Math.max(0, Math.min(1, (t - T.solido[i] - .2) / .5)), lin = fs * .2 * k;
          ctx.globalAlpha = a * k; ctx.strokeStyle = ORO; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + lin, ny); ctx.stroke();
          ctx.fillStyle = ORO2; ctx.textBaseline = 'middle';
          ctx.fillText(p.nota[0], nx + fs * .24, ny); ctx.fillStyle = 'rgba(255,255,255,.72)';
          ctx.fillText(txtN, nx + fs * .24 + fsN * 2, ny);
        }
        ctx.restore();
      });
      ctx.globalCompositeOperation = 'lighter';

      // partículas
      const nitido = Math.max(0, Math.min(1, (t - T.nitido) / .55));
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if ((p.nueva && !p.fase) || t < p.t0) continue;
        const [x, y, u] = pos(p, t);
        let alfa = Math.min(1, u * 3);
        if (!p.fase) alfa *= 1 - Math.max(0, Math.min(1, (t - T.solido[p.g]) / .55)) * .72;
        else if (p.sobra) alfa *= 1 - u;
        else alfa *= 1 - nitido * .85;
        let tono = p.tono;
        if (p.fase && p.a) { const k = Math.min(1, u * 1.2); tono = aHex(p.de[0] + (p.a[0] - p.de[0]) * k, p.de[1] + (p.a[1] - p.de[1]) * k, p.de[2] + (p.a[2] - p.de[2]) * k); }
        const tam = paso * 2.5 * p.s * (u < 1 ? 1.6 - u * .6 : 1);
        ctx.globalAlpha = alfa * (.62 + .38 * Math.sin(p.f + t * 7));
        ctx.drawImage(sprite(tono), x - tam / 2, y - tam / 2, tam, tam);
      }

      // chispas sueltas (algunas con forma de estrella)
      for (let i = chispas.length - 1; i >= 0; i--) {
        const c = chispas[i]; c.x += c.vx; c.y += c.vy; c.vy += .1; c.vx *= .97; c.vida -= c.dec;
        if (c.vida <= 0) { chispas.splice(i, 1); continue; }
        ctx.globalAlpha = c.vida; const s = c.s * (.5 + c.vida * .5);
        if (c.est) { ctx.fillStyle = c.tono; estrella(ctx, c.x, c.y, s * .45, c.vida * 4); ctx.fill(); }
        else ctx.drawImage(sprite(c.tono), c.x - s / 2, c.y - s / 2, s, s);
      }

      // cabeza de la varita: estrella dorada que gira y brilla
      if (varita) {
        ctx.globalAlpha = 1; const s = fs * .55 * (1 + .14 * Math.sin(t * 30));
        ctx.drawImage(sprite(ORO2), vx - s / 2, vy - s / 2, s, s);
        ctx.globalCompositeOperation = 'source-over';
        const g = ctx.createLinearGradient(vx - fs * .12, vy - fs * .12, vx + fs * .12, vy + fs * .12); g.addColorStop(0, '#fff6d8'); g.addColorStop(1, ORO);
        ctx.fillStyle = g; estrella(ctx, vx, vy, fs * .12, t * 3); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
      }

      // logo nítido + destello dorado
      ctx.globalCompositeOperation = 'source-over';
      if (nitido > 0) {
        if (!destello) { destello = t; chisporroteo(centro[0], centro[1], movil ? 50 : 90, 9); pie.classList.add('ver'); }
        const dt = t - destello, pulso = 1 + .025 * Math.sin(Math.min(1, dt / .6) * Math.PI);
        ctx.save(); ctx.translate(centro[0], centro[1]); ctx.scale(pulso, pulso);
        const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, lw * .62);
        halo.addColorStop(0, 'rgba(244,212,136,.20)'); halo.addColorStop(.5, 'rgba(199,155,242,.10)'); halo.addColorStop(1, 'rgba(199,155,242,0)');
        ctx.globalAlpha = nitido; ctx.fillStyle = halo; ctx.fillRect(-lw * .62, -lw * .62, lw * 1.24, lw * 1.24);
        if (hayLogo) { ctx.shadowColor = 'rgba(244,212,136,.45)'; ctx.shadowBlur = 24; ctx.drawImage(logo, -lw / 2, -lh / 2, lw, lh); ctx.shadowBlur = 0; ctx.drawImage(logo, -lw / 2, -lh / 2, lw, lh); }
        ctx.restore();
        if (dt < 1) {   // anillo de luz
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - dt) * .6; ctx.strokeStyle = ORO2; ctx.lineWidth = 2 + (1 - dt) * 7;
          ctx.beginPath(); ctx.arc(centro[0], centro[1], 40 + dt * Math.max(W, H) * .5, 0, 6.28); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
        }
      }
      ctx.globalAlpha = 1;

      // 5 · Iris dorado: se abre desde el logo y deja ver la web
      if (t > T.iris) {
        arrancarVideo();
        const u = easeIO((t - T.iris) / (T.fin - T.iris));
        const r = u * (Math.hypot(Math.max(centro[0], W - centro[0]), Math.max(centro[1], H - centro[1])) + 40);
        const m = `radial-gradient(circle at ${centro[0]}px ${centro[1]}px, transparent ${r}px, #000 ${r + 2}px)`;
        n.style.webkitMaskImage = m; n.style.maskImage = m;
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(244,212,136,.9)'; ctx.lineWidth = 5; ctx.shadowColor = ORO2; ctx.shadowBlur = 24;
        ctx.beginPath(); ctx.arc(centro[0], centro[1], r + 4, 0, 6.28); ctx.stroke(); ctx.shadowBlur = 0;
        if (u >= 1) return terminar(false);
      }
      if (!acabada) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  if (document.body) intro();
  else document.addEventListener('DOMContentLoaded', intro, { once: true });
})();
