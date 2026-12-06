/* Presentadoras con vida · Ovidio RecreArte
   Cada sección la presenta un personaje que salta al llegar, habla en un bocadillo, flota y reacciona al tocarlo.
   Viven en el espacio libre de arriba y abajo de cada sección: no tapan texto ni fotos (escritorio y móvil). */
(() => {
  const sc = document.currentScript;
  const SET = sc.dataset.set;                 // "3d" | "neon"
  const BASE = sc.dataset.base;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const root = document.documentElement;
  root.classList.add('dc-' + SET);

  const FILES = {
    '3d': { rabbit:'conejo', hatrabbit:'chistera-conejo', wand:'varita', crystal:'bola-cristal', cards:'cartas', scarf:'panuelos-caja',
      dog:'perrito-globo', palette:'paleta-pintacaras', butterfly:'mariposa', puppet:'titere', book:'libro-magico', cake:'tarta', gift:'regalo',
      crown:'corona-cumple', confetti:'confeti', lollipop:'piruleta', popcorn:'palomitas', chalice:'caliz', rings:'anillos', baby:'chupete-sonajero',
      scissors:'tijera-lazo', santa:'gorro-noel', tree:'arbol-navidad', bell:'campana', kings:'corona-reyes', snow:'copo-nieve', pumpkin:'calabaza',
      ghost:'fantasma', heart:'corazon-globo', sun:'sol-gafas', column:'columna-globos', uno:'numero-uno', bubble:'globo-burbuja', arch:'arco-globos',
      bouquet:'ramo-globos', balloon:'globo-morado',
      clubs:'malabares', marionette:'marioneta', cape:'capa', glitter:'purpurina', drum:'tambor', envelope:'sobre', bflower:'flor-globo', pinwheel:'molinillo',
      rosette:'escarapela', floralarch:'arco-flores', champagne:'copa', cupcake:'cupcake', pinata:'pinata', kite:'cometa', moon:'luna-globo', soap:'pompas',
      mask:'antifaz', watch:'reloj', ticket:'entrada', stage:'teatrillo', reel:'globos-largos', paintjar:'pintura' },
    neon: { rocket:'cohete', dice:'dado', scarf:'panuelo', crystal:'bola-cristal', parachute:'paracaidas', bucket:'cubo-pala', popcorn:'palomitas',
      lollipop:'piruleta', baby:'chupete-sonajero', chalice:'caliz', rings:'anillos', uno:'numero-uno', scissors:'tijera-lazo', witch:'bruja',
      bat:'murcielago', ghost:'fantasma', tree:'arbol-navidad', bell:'campana', kings:'corona-reyes', camel:'camello', reindeer:'reno',
      palm:'palmera', wave:'ola', poinsettia:'flor-pascua' }
  }[SET];

  const ANIM = { balloon:'dc-sway', bouquet:'dc-sway', bubble:'dc-sway', uno:'dc-sway', heart:'dc-sway', parachute:'dc-sway', column:'dc-sway', arch:'dc-float',
    rabbit:'dc-bob', hatrabbit:'dc-bob', puppet:'dc-bob', dog:'dc-bob', ghost:'dc-bob', santa:'dc-bob', sun:'dc-spin', snow:'dc-spin', dice:'dc-spin',
    rocket:'dc-wiggle', clubs:'dc-wiggle', drum:'dc-wiggle', marionette:'dc-sway', kite:'dc-sway', moon:'dc-sway', pinwheel:'dc-spin', bflower:'dc-pulse', glitter:'dc-pulse', pinata:'dc-sway', soap:'dc-float', bell:'dc-wiggle', wand:'dc-wiggle', scissors:'dc-wiggle', crystal:'dc-pulse', tree:'dc-pulse', butterfly:'dc-pulse', bat:'dc-float' };

  // lo que dice cada presentadora al llegar a su sección
  const BYID = { enfoque:'No son globos: <em>¡son ambientes!</em>', incluye:'¡Todo esto <em>va incluido</em>!', galeria:'Mira <em>cómo quedan</em>…',
    formatos:'Elige tu <em>punto de partida</em>', propuesta:'¡Cuéntame <em>tu idea</em>!', preguntas:'¿Dudas? <em>Te las resuelvo</em>', manifiesto:'Piensa, crea… <em>¡vive!</em>',
    servicios:'¡Todo para <em>tu fiesta</em>!', trabajos:'Fiestas <em>recientes</em>' };
  const BYCLS = { 'ops-sec':'Familias <em>felices</em>, ¡de verdad!', 'otros-sec':'¡Y hay <em>mucho más</em>!', cierre:'¡Nos vemos <em>en tu fiesta</em>!', 'tp-sec':'¡Esta temporada <em>hay magia</em>!',
    'pr-sec':'De la idea <em>al gran día</em>', esp:'Decoración <em>a medida</em>', mani:'Más de <em>doce años</em> celebrando', 'prop-sec':'¡Cuéntame <em>tu idea</em>!' };
  const GENERIC = ['¡Mira <em>esto</em>!', '¡Ahora viene <em>lo bueno</em>!', '¡Atento, <em>que sorprendemos</em>!'];
  const EXTRA = ['¡Hola! ¿<em>Jugamos</em>?', '¡Vamos a <em>celebrarlo</em>!', '¡Pídenos <em>tu idea</em>!', '¡Eso es <em>magia</em>!', '¡Qué <em>fiesta</em> más buena!'];
  const HERO = { hatrabbit:'¡Abracadabra!', bouquet:'¡Que suban <em>los globos</em>!', dog:'¡Guau… <em>de globo</em>!', puppet:'¡Hola, <em>hola niños</em>!', santa:'¡Jo, jo, <em>jo</em>!',
    scissors:'¡Inauguramos!', crystal:'Veo… <em>¡una fiesta!</em>', uno:'¡Hoy es <em>tu día</em>!', gift:'¡<em>Sorpresa</em>!', tree:'¡Feliz <em>Navidad</em>!', parachute:'¡Llega <em>la fiesta</em>!',
    rocket:'¡3, 2, 1… <em>fiesta</em>!', witch:'¡Hola, <em>hola</em>!', heart:'Con mucho <em>cariño</em>', pinata:'¡A <em>por los caramelos</em>!', marionette:'¡Mira, <em>sin manos</em>!', envelope:'Te escribo <em>hoy mismo</em>' };

  const PAGES = {
    index: { hero:{ d:'hatrabbit', n:'crystal' }, keys:['bouquet','wand','crown','pinata','uno','confetti','rabbit','drum','cake','floralarch','gift','butterfly','palette','tree','popcorn','kings','heart','sun','lollipop','rings'], n:['crystal','rocket','dice','parachute','uno','popcorn','lollipop','kings','tree','palm','wave','bell','baby','rings','scissors','bucket','scarf'] },
    'decoracion-con-globos': { hero:{ d:'bouquet', n:'uno' }, keys:['uno','bubble','column','balloon','confetti','gift','arch','bouquet','cake','moon','floralarch','heart','crown','champagne','soap'], n:['uno','parachute','rocket','popcorn','lollipop','baby','rings','scissors','kings','bell'] },
    'show-de-magia': { hero:{ d:'hatrabbit', n:'crystal' }, keys:['wand','rabbit','scarf','cards','crystal','cape','glitter','mask','watch','kings','book','confetti'], n:['crystal','dice','scarf','rocket','bat','witch','kings','ghost','parachute'] },
    'pintacaras-y-globoflexia': { hero:{ d:'dog', n:'parachute' }, keys:['palette','paintjar','butterfly','bflower','reel','balloon','lollipop','soap','pinwheel','sun','heart','popcorn'], n:['parachute','lollipop','bucket','popcorn','rocket','baby','uno','crystal'] },
    'animacion-infantil': { hero:{ d:'pinata', n:'rocket' }, keys:['pinata','clubs','drum','kite','pinwheel','confetti','cupcake','popcorn','soap','gift','cake','balloon','dog','sun','uno'], n:['rocket','parachute','popcorn','lollipop','bucket','uno','dice','baby'] },
    'titeres-y-cuentacuentos': { hero:{ d:'marionette', n:'witch' }, keys:['puppet','marionette','stage','book','mask','cape','wand','butterfly','rabbit','heart','glitter'], n:['witch','bat','ghost','crystal','kings','dice','scarf','rocket'] },
    'navidad-y-personajes': { hero:{ d:'santa', n:'tree' }, keys:['tree','bell','kings','snow','gift','heart','confetti'], n:['tree','bell','kings','camel','reindeer','poinsettia','rocket','parachute'] },
    'empresas-e-inauguraciones': { hero:{ d:'scissors', n:'scissors' }, keys:['ticket','champagne','scissors','confetti','crown','uno','envelope','rosette','kings','rings','balloon','bouquet'], n:['scissors','rocket','kings','uno','parachute','rings','bell','crystal'] },
    'sobre-ovidio': { hero:{ d:'heart', n:'crystal' }, keys:['book','heart','rosette','watch','wand','rabbit','sun','envelope','butterfly','crystal'], n:['crystal','palm','wave','rings','baby','kings','rocket'] },
    contacto: { hero:{ d:'envelope', n:'parachute' }, keys:['envelope','bouquet','heart','confetti','ticket','balloon','sun','champagne'], n:['parachute','palm','wave','rocket','crystal'] }
  };

  const slug = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  const cfg = PAGES[slug] || PAGES.index;
  const keys = (SET === 'neon' ? cfg.n : cfg.keys).filter(k => FILES[k]);
  // para que no se repitan seguidas: en neón solo se rellena con piezas genéricas (nada de brujas en una fiesta de cumpleaños)
  const POOL = SET === 'neon' ? ['crystal','rocket','parachute','dice','uno','popcorn','lollipop','kings','scissors','baby','chalice','rings','scarf'] : Object.keys(FILES);
  POOL.forEach(k => { if (FILES[k] && !keys.includes(k)) keys.push(k); });
  if (!keys.length) return;

  // medidas según pantalla
  const M = () => {
    const w = innerWidth, k = Math.max(.82, Math.min(1.08, w / 1440));
    if (w < 700) return { P: 150, C: 112, H: 200 };
    if (w < 1100) return { P: Math.round(170 * k), C: Math.round(120 * k), H: Math.round(220 * k) };
    return { P: Math.round(235 * k), C: Math.round(150 * k), H: Math.round(260 * k) };
  };

  const mkImg = key => { const i = new Image(); i.src = BASE + FILES[key] + '.webp'; i.alt = ''; i.decoding = 'async'; i.draggable = false; i.className = 'dc-a'; return i; };

  const burst = (el, n = 9) => {
    for (let j = 0; j < n; j++) {
      const s = document.createElement('i'); s.className = 'dc-sp';
      const a = Math.random() * Math.PI * 2, d = 55 + Math.random() * 80;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d - 24 + 'px');
      s.style.color = ['#f4d488', '#ffd7f0', '#d9b8ff', '#ffbf6b'][j % 4]; s.style.width = s.style.height = (9 + Math.random() * 13) + 'px';
      el.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  };
  const react = (act, bub, texts) => {
    if (!reduce) { act.classList.remove('hit', 'shake'); void act.offsetWidth; act.classList.add('hit'); burst(act); setTimeout(() => act.classList.remove('hit'), 900); }
    if (bub && texts) { bub.innerHTML = texts[(act._n = ((act._n || 0) + 1)) % texts.length]; bub.classList.add('v'); }
  };

  // construye un personaje (presentadora, compañera o protagonista)
  const build = (cls, key, side, text, extra) => {
    const wrap = document.createElement('div'); wrap.className = cls + ' ' + side; wrap.setAttribute('aria-hidden', 'true');
    const act = document.createElement('div'); act.className = 'dc-act';
    act.style.setProperty('--an', ANIM[key] || 'dc-float'); act.style.setProperty('--dur', (5 + Math.random() * 3.5).toFixed(1) + 's');
    const p = document.createElement('div'); p.className = 'dc-p'; p.appendChild(mkImg(key)); act.appendChild(p); wrap.appendChild(act);
    let bub = null;
    if (text) {
      bub = document.createElement('div'); bub.className = 'dc-bub'; bub.innerHTML = text; wrap.appendChild(bub);
      const all = [text, ...extra]; const go = () => react(act, bub, all);
      act.addEventListener('pointerenter', go); act.addEventListener('click', go);
    } else { act.addEventListener('pointerenter', () => react(act)); act.addEventListener('click', () => react(act)); }
    return { wrap, act, bub };
  };

  const secs = [...document.querySelectorAll('section.sec, section.cierre, section.tp-sec')].filter((s, i, a) => a.indexOf(s) === i);
  const pads = [];
  const actors = [];
  let ki = 0;

  secs.forEach((sec, si) => {
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    sec.classList.add('dc-host');
    const id = sec.id, cl = [...sec.classList];
    const text = BYID[id] || BYCLS[cl.find(c => BYCLS[c])] || GENERIC[si % GENERIC.length];
    const side = si % 2 === 0 ? 'dl' : 'dr', opp = side === 'dl' ? 'dr' : 'dl';
    const pres = build('dc-pres', keys[ki++ % keys.length], side, text, EXTRA.slice(si % 3, si % 3 + 3));
    sec.prepend(pres.wrap);
    actors.push({ ...pres, sec, kind: 'pres', delay: .1 });
    let comp = null;
    if (si < secs.length - 1) {
      comp = build('dc-comp', keys[ki++ % keys.length], side, null, []);
      sec.appendChild(comp.wrap);
      actors.push({ ...comp, sec, kind: 'comp', delay: .35 });
    }
    pads.push({ sec, pres: pres.wrap, comp: comp && comp.wrap });
  });

  // personaje principal de la cabecera
  const hero = document.querySelector('.hs, .hero-cine');
  let heroObj = null;
  if (hero) {
    const key = cfg.hero[SET === 'neon' ? 'n' : 'd'];
    if (FILES[key]) {
      const index = hero.classList.contains('hero-cine');
      if (!index) {   // la cabecera de la portada va limpia, sin personaje
        heroObj = build('dc-prota', key, 'dr', HERO[key] || '¡Hola!', EXTRA);
        heroObj.wrap.classList.add(index ? 'ft' : 'fl'); hero.appendChild(heroObj.wrap);
        if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
        actors.push({ ...heroObj, sec: hero, kind: 'hero', delay: 1.1 });
      }
    }
  }

  // espacio libre: sube el relleno de cada sección lo justo para que quepa el personaje
  const layout = () => {
    const m = M();
    pads.forEach(({ sec, pres, comp }) => {
      sec.style.paddingTop = ''; sec.style.paddingBottom = '';
      const cs = getComputedStyle(sec), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
      pres.style.setProperty('--dh', m.P + 'px'); pres.style.setProperty('--top', '16px');
      const needT = m.P + 16 + 34; if (pt < needT) sec.style.paddingTop = needT + 'px';
      if (comp) { comp.style.setProperty('--dh', m.C + 'px'); comp.style.setProperty('--bot', '12px'); const needB = m.C + 12 + 30; if (pb < needB) sec.style.paddingBottom = needB + 'px'; }
    });
    if (heroObj) {
      const index = hero.classList.contains('hero-cine');
      let h = index ? Math.round(m.H * .85) : m.H;
      if (!index) {
        // el personaje queda siempre a la vista: justo debajo del contenido de la cabecera, o al pie de la pantalla si hay sitio
        hero.style.paddingBottom = ''; hero.style.paddingTop = innerWidth >= 1100 ? '122px' : '';
        h = Math.max(150, Math.min(m.H, 260));
        const g = hero.querySelector('.hs-grid') || hero;
        const gridBottom = () => g.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
        const pb0 = parseFloat(getComputedStyle(hero).paddingBottom), need = h + 46;
        if (pb0 < need) hero.style.paddingBottom = need + 'px';
        const gb = gridBottom(), top = Math.max(gb + 14, innerHeight - h - 24);
        heroObj.wrap.style.setProperty('--dh', h + 'px');
        heroObj.wrap.style.top = Math.round(top) + 'px'; heroObj.wrap.style.bottom = 'auto';
        const hh = hero.getBoundingClientRect().height, short = top + h + 20 - hh;
        if (short > 0) hero.style.paddingBottom = (parseFloat(getComputedStyle(hero).paddingBottom) + short) + 'px';
        return;
      }
      heroObj.wrap.style.setProperty('--dh', h + 'px');
      heroObj.wrap.style.setProperty('--topy', '22%');
    }
  };
  layout(); let rt, lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(layout, 150); });

  // aparecen al verse
  const io = new IntersectionObserver(es => es.forEach(e => {
    const a = actors.find(x => x.wrap === e.target); if (!a) return;
    if ((a.kind === 'hero' ? e.isIntersecting : e.intersectionRatio >= .35) && !a.act.classList.contains('on')) {
      a.act.style.setProperty('--dl', a.delay + 's'); a.act.classList.add('on');
      setTimeout(() => { burst(a.act, 8); if (a.bub) a.bub.classList.add('v'); }, (a.delay + .75) * 1000);
    }
    a.on = e.isIntersecting;
  }), { threshold: [0, .35] });
  actors.forEach(a => io.observe(a.wrap));

  const touch = matchMedia('(pointer:coarse)').matches;
  if (!reduce) {
    // de vez en cuando llaman la atención
    setInterval(() => {
      if (document.hidden) return;
      const vis = actors.filter(a => a.on); if (!vis.length) return;
      const a = vis[Math.floor(Math.random() * vis.length)];
      a.act.classList.remove('shake'); void a.act.offsetWidth; a.act.classList.add('shake');
      setTimeout(() => a.act.classList.remove('shake'), 950);
      if (a.bub && !a.bub.classList.contains('v')) { a.bub.classList.add('v'); setTimeout(() => a.bub.classList.remove('v'), 3200); }
    }, 5200);
    // un pequeño paralaje con el scroll
    let tick = false;
    const upd = () => {
      tick = false; const vh = innerHeight;
      actors.forEach(a => {
        if (!a.on || a.kind === 'hero') return;
        const r = a.sec.getBoundingClientRect();
        const d = Math.max(-10, Math.min(10, (r.top + r.height / 2 - vh / 2) * (a.kind === 'comp' ? -.02 : .02)));
        a.act.style.setProperty('--py', d.toFixed(1) + 'px');
      });
    };
    if (!touch) addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  }
})();
