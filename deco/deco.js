/* Marcas decorativas con vida · Ovidio RecreArte
   Aparecen con un salto al llegar a cada sección, flotan, se mueven con el scroll,
   reaccionan al tocarlas y cada página tiene su protagonista en la cabecera. */
(() => {
  const sc = document.currentScript;
  const SET = sc.dataset.set;                 // "3d" | "neon"
  const BASE = sc.dataset.base;               // carpeta de imágenes
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.documentElement.classList.add('dc-' + SET);

  // clave → archivo (cada versión tiene los suyos)
  const FILES = {
    '3d': { rabbit:'conejo', hatrabbit:'chistera-conejo', wand:'varita', crystal:'bola-cristal', cards:'cartas', scarf:'panuelos-caja',
      dog:'perrito-globo', palette:'paleta-pintacaras', butterfly:'mariposa', puppet:'titere', book:'libro-magico', cake:'tarta', gift:'regalo',
      crown:'corona-cumple', confetti:'confeti', lollipop:'piruleta', popcorn:'palomitas', chalice:'caliz', rings:'anillos', baby:'chupete-sonajero',
      scissors:'tijera-lazo', santa:'gorro-noel', tree:'arbol-navidad', bell:'campana', kings:'corona-reyes', snow:'copo-nieve', pumpkin:'calabaza',
      ghost:'fantasma', heart:'corazon-globo', sun:'sol-gafas', column:'columna-globos', uno:'numero-uno', bubble:'globo-burbuja', arch:'arco-globos',
      bouquet:'ramo-globos', balloon:'globo-morado' },
    neon: { rocket:'cohete', dice:'dado', scarf:'panuelo', crystal:'bola-cristal', parachute:'paracaidas', bucket:'cubo-pala', popcorn:'palomitas',
      lollipop:'piruleta', baby:'chupete-sonajero', chalice:'caliz', rings:'anillos', uno:'numero-uno', scissors:'tijera-lazo', witch:'bruja',
      bat:'murcielago', ghost:'fantasma', tree:'arbol-navidad', bell:'campana', kings:'corona-reyes', camel:'camello', reindeer:'reno',
      palm:'palmera', wave:'ola', poinsettia:'flor-pascua' }
  }[SET];

  // cómo se mueve cada una
  const ANIM = { balloon:'dc-sway', bouquet:'dc-sway', bubble:'dc-sway', uno:'dc-sway', heart:'dc-sway', parachute:'dc-sway', column:'dc-sway',
    rabbit:'dc-bob', hatrabbit:'dc-bob', puppet:'dc-bob', dog:'dc-bob', ghost:'dc-bob', sun:'dc-spin', snow:'dc-spin', rocket:'dc-wiggle',
    crystal:'dc-pulse', tree:'dc-pulse', bell:'dc-wiggle', wand:'dc-wiggle', scissors:'dc-wiggle', butterfly:'dc-pulse', dice:'dc-spin', bat:'dc-float' };
  const SAY = { hatrabbit:'¡Abracadabra!', bouquet:'¡Que suban los globos!', dog:'¡Guau… de globo!', puppet:'¡Hola, hola, niños!', santa:'¡Jo, jo, jo!',
    scissors:'¡Inauguramos!', crystal:'Veo… ¡una fiesta!', uno:'¡Hoy es tu día!', gift:'¡Sorpresa!', tree:'¡Feliz Navidad!', parachute:'¡Llega la fiesta!',
    rocket:'¡3, 2, 1… fiesta!', witch:'¡Hola, hola!', heart:'Con mucho cariño' };

  // cada página: protagonista (d=3D, n=neón) y piezas que se reparten por las secciones
  const PAGES = {
    index: { hero:{ d:'hatrabbit', n:'crystal' }, keys:['bouquet','wand','crown','rocket','uno','confetti','rabbit','dice','cake','parachute','gift','butterfly','palette','tree','popcorn','kings','heart','sun','lollipop','rings'], n:['crystal','rocket','dice','parachute','uno','popcorn','lollipop','kings','tree','palm','wave','bell','baby','rings','scissors','bucket','scarf'] },
    'decoracion-con-globos': { hero:{ d:'bouquet', n:'uno' }, keys:['uno','bubble','column','balloon','confetti','gift','arch','bouquet','cake','parachute','heart','crown'], n:['uno','parachute','rocket','popcorn','lollipop','baby','rings','scissors','kings','bell'] },
    'show-de-magia': { hero:{ d:'hatrabbit', n:'crystal' }, keys:['wand','rabbit','scarf','dice','cards','crystal','confetti','rocket','kings','book'], n:['crystal','dice','scarf','rocket','bat','witch','kings','ghost','parachute'] },
    'pintacaras-y-globoflexia': { hero:{ d:'dog', n:'parachute' }, keys:['palette','butterfly','balloon','lollipop','bouquet','confetti','sun','bucket','heart','popcorn'], n:['parachute','lollipop','bucket','popcorn','rocket','baby','uno','crystal'] },
    'animacion-infantil': { hero:{ d:'bouquet', n:'rocket' }, keys:['confetti','lollipop','popcorn','gift','cake','parachute','bucket','sun','balloon','dog','rocket','uno'], n:['rocket','parachute','popcorn','lollipop','bucket','uno','dice','baby'] },
    'titeres-y-cuentacuentos': { hero:{ d:'puppet', n:'witch' }, keys:['book','confetti','crown','wand','butterfly','ghost','witch','bat','rabbit','heart'], n:['witch','bat','ghost','crystal','kings','dice','scarf','rocket'] },
    'navidad-y-personajes': { hero:{ d:'santa', n:'tree' }, keys:['tree','bell','kings','snow','camel','reindeer','poinsettia','gift','heart','confetti'], n:['tree','bell','kings','camel','reindeer','poinsettia','rocket','parachute'] },
    'empresas-e-inauguraciones': { hero:{ d:'scissors', n:'scissors' }, keys:['uno','confetti','crown','rocket','balloon','gift','bouquet','kings','parachute','rings'], n:['scissors','rocket','kings','uno','parachute','rings','bell','crystal'] },
    'sobre-ovidio': { hero:{ d:'heart', n:'crystal' }, keys:['book','heart','wand','rabbit','palm','wave','sun','butterfly','crystal'], n:['crystal','palm','wave','rings','baby','kings','rocket'] },
    contacto: { hero:{ d:'gift', n:'parachute' }, keys:['bouquet','confetti','heart','balloon','palm','wave','sun'], n:['parachute','palm','wave','rocket','crystal'] }
  };

  const slug = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  const cfg = PAGES[slug] || PAGES.index;
  const keys = (SET === 'neon' ? cfg.n : cfg.keys).filter(k => FILES[k]);
  if (!keys.length) return;

  const k = () => Math.max(.5, Math.min(1, innerWidth / 1440));
  const setK = () => document.documentElement.style.setProperty('--k', k());
  setK(); addEventListener('resize', setK);

  const rnd = s => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
  const SIZE = { column:120, uno:112, bubble:112, arch:190, bouquet:130, balloon:80, confetti:130, gift:116, cake:128, rabbit:110, hatrabbit:140, wand:120,
    crystal:112, cards:118, scarf:130, dog:124, palette:140, butterfly:120, puppet:132, book:146, crown:120, lollipop:104, popcorn:104, chalice:96, rings:120,
    baby:118, scissors:136, santa:130, tree:112, bell:104, kings:132, snow:116, pumpkin:112, ghost:104, heart:100, sun:112, rocket:112, dice:110,
    parachute:116, bucket:108, witch:124, bat:130, camel:120, reindeer:100, palm:112, wave:124, poinsettia:112 };

  const files = new Set();
  const img = key => { const f = BASE + FILES[key] + '.webp'; files.add(f); return f; };

  const mkImg = (key, alt = '') => {
    const i = new Image(); i.src = img(key); i.alt = alt; i.decoding = 'async'; i.loading = 'lazy'; i.draggable = false; i.className = 'dc-a';
    return i;
  };

  // destellos
  const burst = (el, n = 9) => {
    for (let j = 0; j < n; j++) {
      const s = document.createElement('i'); s.className = 'dc-sp';
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d - 20 + 'px');
      s.style.color = ['#f4d488', '#ffd7f0', '#d9b8ff', '#ffbf6b'][j % 4]; s.style.width = s.style.height = (8 + Math.random() * 12) + 'px';
      el.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  };
  const react = el => { if (reduce) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); burst(el); setTimeout(() => el.classList.remove('hit'), 850); };

  // ---- secciones donde van las piezas ----
  const secs = [...document.querySelectorAll('section.sec, section.cierre, section.conf-sec, section.tp-sec')].filter((s, i, a) => a.indexOf(s) === i);
  const items = [];
  let ki = 0, n = 0;
  secs.forEach((sec, si) => {
    const dark = sec.classList.contains('sec-noche');
    const host = document.createElement('div'); host.className = 'dc'; host.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    sec.classList.add('dc-host'); sec.prepend(host);
    for (let j = 0; j < 2; j++) {
      const key = keys[ki++ % keys.length];
      const left = (si + j) % 2 === 0;
      const el = document.createElement('div'); el.className = 'dc-i' + (j ? ' s2' : '');
      const r1 = rnd(++n), r2 = rnd(n + 77), r3 = rnd(n + 31);
      const y = j === 0 ? 8 + r1 * 24 : 58 + r1 * 28;
      el.style.setProperty('--w', Math.round((SIZE[key] || 110) * (dark ? .95 : 1) * (.9 + r2 * .25)) + 'px');
      el.style[left ? 'left' : 'right'] = (0.2 + r3 * 1.8) + '%';
      el.style.top = y + '%';
      el.style.setProperty('--dl', (j * .25 + r2 * .35).toFixed(2) + 's');
      el.style.setProperty('--dur', (5.5 + r3 * 4).toFixed(1) + 's');
      el.style.setProperty('--an', ANIM[key] || 'dc-float');
      const p = document.createElement('div'); p.className = 'dc-p'; p.appendChild(mkImg(key));
      el.appendChild(p); host.appendChild(el);
      el.addEventListener('pointerenter', () => react(el)); el.addEventListener('click', () => react(el));
      items.push({ el, sec, depth: (j ? -1 : 1) * (.05 + r2 * .12) });
    }
  });

  // ---- protagonista de la cabecera ----
  const hero = document.querySelector('.hs, .hero-cine');
  let heroEl = null;
  if (hero) {
    const key = cfg.hero[SET === 'neon' ? 'n' : 'd'];
    if (FILES[key]) {
      heroEl = document.createElement('div'); heroEl.className = 'dc-hero';
      heroEl.style.setProperty('--w', (key === 'bouquet' || key === 'hatrabbit' ? 250 : 220) + 'px');
      heroEl.style.setProperty('--an', ANIM[key] || 'dc-bob');
      const media = hero.querySelector('.hs-media');
      if (media) { heroEl.style.left = '-14%'; heroEl.style.bottom = '-34px'; media.appendChild(heroEl); }
      else if (hero.classList.contains('hero-cine')) { heroEl.style.right = '5%'; heroEl.style.top = '24%'; hero.appendChild(heroEl); }
      else { heroEl.style.right = '6%'; heroEl.style.bottom = '8%'; hero.appendChild(heroEl); }
      const p = document.createElement('div'); p.className = 'dc-p'; p.appendChild(mkImg(key)); heroEl.appendChild(p);
      const say = SAY[key]; let bub;
      if (say) { bub = document.createElement('span'); bub.className = 'dc-say'; bub.textContent = say; heroEl.appendChild(bub); }
      heroEl.setAttribute('aria-hidden', 'true');
      const hello = () => { if (bub) { bub.classList.add('v'); setTimeout(() => bub.classList.remove('v'), 2600); } };
      heroEl.addEventListener('pointerenter', () => { react(heroEl); hello(); }); heroEl.addEventListener('click', () => { react(heroEl); hello(); });
      setTimeout(() => { heroEl.classList.add('on'); setTimeout(() => { burst(heroEl, 10); hello(); }, 1500); }, 300);
      if (!reduce) setInterval(() => { if (!document.hidden) burst(heroEl, 4); }, 6500);
      // sigue suavemente al ratón
      if (!reduce && matchMedia('(pointer:fine)').matches) hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        heroEl.style.setProperty('--mx', (-x * 26) + 'px'); heroEl.style.setProperty('--my', (-y * 18) + 'px');
      });
    }
  }

  // ---- aparecen al verse + paralaje ----
  const vis = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { vis.add(e.target); items.filter(i => i.sec === e.target).forEach(i => i.el.classList.add('on')); }
    else vis.delete(e.target);
  }), { rootMargin: '0px 0px -12% 0px', threshold: .08 });
  secs.forEach(s => io.observe(s));

  if (!reduce) {
    let tick = false;
    const upd = () => {
      tick = false; const vh = innerHeight;
      items.forEach(i => {
        if (!vis.has(i.sec)) return;
        const r = i.sec.getBoundingClientRect();
        i.el.style.setProperty('--py', ((r.top + r.height / 2 - vh / 2) * i.depth).toFixed(1) + 'px');
      });
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
})();
