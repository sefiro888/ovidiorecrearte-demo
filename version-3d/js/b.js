/* Ovidio RecreArte · Versión B — interacciones (sin librerías) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const ancho = () => innerWidth;

  // -------------------------------------------------------------------------
  // 0. Telón entre páginas
  // -------------------------------------------------------------------------
  const telon = $('[data-telon]');
  addEventListener('pageshow', e => { if (e.persisted) telon.classList.remove('entra', 'entra-desde'); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || quieto || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || url.pathname === location.pathname) return;
    e.preventDefault();
    telon.classList.add('entra-desde');
    void telon.offsetWidth;
    telon.classList.remove('entra-desde'); telon.classList.add('entra');
    setTimeout(() => { location.href = a.href; }, 560);
  });

  // -------------------------------------------------------------------------
  // 1. Temporada: cambia sola por fecha (?temporada=xxx para la demo)
  // -------------------------------------------------------------------------
  const temporadas = JSON.parse(document.body.dataset.temporadas || '[]');
  const forzada = new URLSearchParams(location.search).get('temporada');
  const hoy = new Date(), md = (hoy.getMonth() + 1) * 100 + hoy.getDate();
  const dentro = t => { const d = t.desde[0] * 100 + t.desde[1], h = t.hasta[0] * 100 + t.hasta[1]; return d <= h ? md >= d && md <= h : md >= d || md <= h; };
  const temp = temporadas.find(t => t.id === forzada) || temporadas.find(dentro);
  if (temp) {
    $$('[data-temporada]').forEach(b => { b.hidden = b.dataset.temporada !== temp.id; });
    $$('[data-temp-pill]').forEach(p => { p.textContent = temp.aviso; });
    $$('[data-temp-chip]').forEach(p => { p.textContent = 'Servicios · ' + temp.chip; });
    // Cuenta atrás
    const bloque = $(`[data-temporada="${temp.id}"] [data-cuenta-atras]`);
    if (bloque && temp.cuenta) {
      const [mes, dia, txt] = temp.cuenta;
      let meta = new Date(hoy.getFullYear(), mes - 1, dia, 0, 0, 0);
      if (meta - hoy < 0) meta = new Date(hoy.getFullYear() + 1, mes - 1, dia);
      $('[data-cuenta-txt]', bloque).textContent = txt;
      const dos = n => String(n).padStart(2, '0');
      const pinta = () => {
        const s = Math.max(0, (meta - new Date()) / 1000);
        $('[data-d]', bloque).textContent = dos(Math.floor(s / 86400));
        $('[data-h]', bloque).textContent = dos(Math.floor(s % 86400 / 3600));
        $('[data-m]', bloque).textContent = dos(Math.floor(s % 3600 / 60));
      };
      pinta(); setInterval(pinta, 20000); bloque.hidden = false;
    }
  }

  // -------------------------------------------------------------------------
  // 2. Cabecera: se esconde al bajar y vuelve al subir
  // -------------------------------------------------------------------------
  const hd = $('[data-hd]'), waF = $('[data-wa-flot]');
  const tactil = matchMedia('(pointer:coarse)').matches;
  let ultimo = 0, acum = 0;
  let waCerrado = false; try { waCerrado = sessionStorage.getItem('wa-x') === '1'; } catch (e) {}
  $('[data-wa-x]')?.addEventListener('click', () => { waCerrado = true; waF.classList.remove('ver'); document.body.classList.remove('con-wa'); try { sessionStorage.setItem('wa-x', '1'); } catch (e) {} });
  const alScroll = () => {
    const y = scrollY;
    hd.classList.toggle('bajo', y > 40);
    const abierto = document.body.classList.contains('con-menu') || $('[data-mega]')?.classList.contains('abierto');
    // histéresis: hacen falta 14 px seguidos en una dirección (evita parpadeos con la inercia y el rebote del móvil)
    if (y < 0 || y > document.documentElement.scrollHeight - innerHeight) { ultimo = y; return; }
    acum = (y - ultimo) * acum >= 0 ? acum + (y - ultimo) : (y - ultimo);
    if (!tactil && acum > 14 && y > 500 && !abierto) hd.classList.add('oculta');   // en móvil la barra no se esconde: menos movimiento al hacer scroll
    if (acum < -14 || y < 500) hd.classList.remove('oculta');
    ultimo = y;
    if (waF && !waCerrado) { if (y > 380) { if (waF.hidden) { waF.hidden = false; void waF.offsetWidth; } waF.classList.add('ver'); } else if (y < 120) waF.classList.remove('ver'); }
  };
  const arr = $('[data-arriba]');
  if (arr) arr.addEventListener('click', () => scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }));
  const alScroll2 = () => {
    const ver = scrollY > innerHeight * 1.2;
    if (arr) { if (ver && arr.hidden) { arr.hidden = false; void arr.offsetWidth; } arr.classList.toggle('ver', ver); }
    document.body.classList.toggle('con-wa', !!waF && waF.classList.contains('ver'));
  };
  addEventListener('scroll', alScroll, { passive: true }); addEventListener('scroll', alScroll2, { passive: true }); alScroll(); alScroll2();

  // -------------------------------------------------------------------------
  // 3. Mega menú (hover en escritorio, clic y teclado)
  // -------------------------------------------------------------------------
  const mega = $('[data-mega]');
  if (mega) {
    const btn = $('button', mega);
    let t;
    const abrir = v => { mega.classList.toggle('abierto', v); btn.setAttribute('aria-expanded', v); };
    btn.addEventListener('click', () => abrir(!mega.classList.contains('abierto')));
    if (fino) {
      mega.addEventListener('mouseenter', () => { clearTimeout(t); abrir(true); });
      mega.addEventListener('mouseleave', () => { t = setTimeout(() => abrir(false), 220); });
    }
    document.addEventListener('click', e => { if (!mega.contains(e.target)) abrir(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && mega.classList.contains('abierto')) { abrir(false); btn.focus(); } });
  }

  // -------------------------------------------------------------------------
  // 4. Menú a pantalla completa (se abre en círculo desde el botón)
  // -------------------------------------------------------------------------
  const burger = $('[data-burger]'), mm = $('[data-mm]'), prevImg = $('[data-mm-img]');
  const menu = v => {
    burger.setAttribute('aria-expanded', v);
    burger.querySelector('.sr').textContent = v ? 'Cerrar menú' : 'Abrir menú';
    document.body.classList.toggle('con-menu', v);
    if (v) {
      const r = burger.getBoundingClientRect();
      mm.style.setProperty('--mx', r.left + r.width / 2 + 'px');
      mm.style.setProperty('--my', r.top + r.height / 2 + 'px');
      mm.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => mm.classList.add('abierto')));
      setTimeout(() => $('a', mm)?.focus({ preventScroll: true }), 500);
    } else {
      mm.classList.remove('abierto');
      setTimeout(() => { if (!mm.classList.contains('abierto')) mm.hidden = true; }, 800);
    }
  };
  $('[data-mm-cerrar]')?.addEventListener('click', () => menu(false));
  $$('.mmx a', mm).forEach(a => a.addEventListener('click', () => menu(false)));
  burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => {
    if (!mm.classList.contains('abierto')) return;
    if (e.key === 'Escape') { menu(false); burger.focus(); }
    if (e.key === 'Tab') { // foco atrapado dentro del menú + botón
      const f = [burger, ...$$('a, button', mm)];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  $$('.mm-lista a', mm).forEach(a => {
    const cambia = () => {
      if (!prevImg || prevImg.src.endsWith(a.dataset.prev.replace('../', ''))) return;
      prevImg.classList.add('cambia');
      setTimeout(() => { prevImg.src = a.dataset.prev; prevImg.onload = () => prevImg.classList.remove('cambia'); }, 200);
    };
    a.addEventListener('mouseenter', cambia); a.addEventListener('focus', cambia);
  });

  // -------------------------------------------------------------------------
  // 5. Cursor propio con etiqueta ("Descubrir", "Ampliar"…)
  // -------------------------------------------------------------------------
  const cur = $('[data-cursor-el]');
  if (false && cur) {   // cursor propio desactivado: puntero normal
    cur.classList.add('activo');
    let x = -100, y = -100, cx = x, cy = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const bucle = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(bucle); };
    bucle();
    document.addEventListener('mouseover', e => {
      const et = e.target.closest('[data-cursor]');
      const en = e.target.closest('a, button, label, summary, input, select, textarea');
      cur.classList.toggle('grande', !!et);
      cur.classList.toggle('enlace', !et && !!en);
      $('span', cur).textContent = et ? et.dataset.cursor : '';
    });
    document.addEventListener('mouseleave', () => { x = y = -100; });
  }

  // -------------------------------------------------------------------------
  // 6. Botones magnéticos y tarjetas con inclinación 3D
  // -------------------------------------------------------------------------
  if (false) {   // botones magnéticos e inclinación desactivados
    $$('[data-magnet]').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
    $$('[data-tilt]').forEach(c => {
      c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(1100px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg) translateY(-4px)`; });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
  }

  // -------------------------------------------------------------------------
  // 7. Héroe: vídeos que se funden y palabras que rotan
  // -------------------------------------------------------------------------
  // si hay intro de entrada (js/intro.js), los turnos empiezan a contar cuando termina
  const trasIntro = f => { if (document.documentElement.classList.contains('intro-on') && !window.__introFin) addEventListener('intro-fin', f, { once: true }); else f(); };
  const hv = $$('.hv'), hidx = $$('[data-hero-idx] button');
  if (hv.length > 1) {
    let i = 0, tm;
    const ir = n => {
      const prev = hv[i]; prev.classList.remove('on'); hidx[i]?.classList.remove('on'); setTimeout(() => prev.pause(), 1400);
      i = (n + hv.length) % hv.length;
      const v = hv[i]; v.preload = 'auto'; try { v.currentTime = 0; } catch (_) {} v.play().catch(() => {});
      v.classList.add('on'); if (hidx[i]) { void hidx[i].offsetWidth; hidx[i].classList.add('on'); }
      clearTimeout(tm); if (!quieto) tm = setTimeout(() => ir(i + 1), 9000);
    };
    hidx.forEach((b, k) => b.addEventListener('click', () => ir(k)));
    trasIntro(() => { if (!quieto) tm = setTimeout(() => ir(1), 9000); });
  }
  // Filosofía "Piensa, crea, vive...": se ilumina una palabra cada vez
  const hcw = $$('.hc-w');
  if (hcw.length > 1 && !quieto) {
    let k = 0;
    trasIntro(() => setInterval(() => { hcw[k].classList.remove('on'); k = (k + 1) % hcw.length; hcw[k].classList.add('on'); }, 2800));
  }
  const rot = $('[data-rot]');
  if (rot) {
    const sp = $$('span', rot); let i = 0;
    const ajusta = () => { rot.style.width = sp[i].offsetWidth + 'px'; };
    document.fonts?.ready.then(ajusta); ajusta();
    if (!quieto && sp.length > 1) setInterval(() => {
      const a = sp[i]; a.classList.remove('on'); a.classList.add('sale'); setTimeout(() => a.classList.remove('sale'), 650);
      i = (i + 1) % sp.length; sp[i].classList.add('on'); ajusta();
    }, 2600);
    addEventListener('resize', ajusta);
  }

  // -------------------------------------------------------------------------
  // 8. Apariciones al hacer scroll + contadores
  // -------------------------------------------------------------------------
  const contar = el => {
    const txt = el.dataset.cuenta, dec = txt.includes(','), fin = parseFloat(txt.replace(',', '.')), suf = el.dataset.suf || '';
    if (quieto) { el.textContent = txt + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const paso = t => { const p = Math.min(1, (t - t0) / dur), v = fin * (1 - Math.pow(1 - p, 3)); el.textContent = (dec ? v.toFixed(1).replace('.', ',') : Math.round(v)) + suf; if (p < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  };
  const oa = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-cuenta]', e.target).concat(e.target.matches('[data-cuenta]') ? [e.target] : []).forEach(contar);
    oa.unobserve(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -50px 0px' });
  $$('.r, .r-img, .google').forEach(el => quieto ? el.classList.add('in') : oa.observe(el));
  if (quieto) $$('[data-cuenta]').forEach(contar);

  // -------------------------------------------------------------------------
  // 9. Efectos ligados al scroll: lectura, paralaje, proceso, horizontal
  // -------------------------------------------------------------------------
  const leer = $$('[data-leer]').map(p => ({ p, w: $$('.w', p) }));
  const ligero = matchMedia('(pointer:coarse), (max-width:900px)').matches;   // móvil/tablet: sin paralaje ni lectura palabra a palabra
  const par = [];   // sin paralaje
  const procesos = $$('[data-proceso]').map(o => ({ o, fill: $('[data-pr-fill]', o), pasos: $$('[data-paso-vis]', o) }));
  const hz = $('[data-hz]'), hzPista = $('[data-hz-pista]'), hzBarra = $('[data-hz-barra]');
  let hzActivo = false;
  const medirHz = () => {
    if (!hz) return;
    hzActivo = ancho() >= 1024 && !quieto;
    if (!hzActivo) { hz.style.height = ''; hzPista.style.transform = ''; return; }
    const dist = hzPista.scrollWidth - ancho();
    hz.style.height = (dist + innerHeight) + 'px';
  };
  const marco = () => {
    const vh = innerHeight;
    if (!ligero) leer.forEach(({ p, w }) => {
      const r = p.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const n = Math.round(prog * w.length);
      w.forEach((x, k) => x.classList.toggle('on', k < n || quieto || ligero));
    });
    par.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.par)).toFixed(1)}px`;
    });
    procesos.forEach(({ o, fill, pasos }) => {
      const r = o.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (vh * .6 - r.top) / r.height));
      fill.style.transform = `scaleY(${prog})`;
      pasos.forEach(s => s.classList.toggle('on', s.getBoundingClientRect().top < vh * .62));
    });
    if (hzActivo) {
      const r = hz.getBoundingClientRect();
      const total = hz.offsetHeight - vh;
      const prog = Math.min(1, Math.max(0, -r.top / total));
      hzPista.style.transform = `translate3d(${-prog * (hzPista.scrollWidth - ancho())}px,0,0)`;
      if (hzBarra) hzBarra.style.transform = `scaleX(${prog})`;
    }
  };
  let pend = false;
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; marco(); }); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { medirHz(); pedir(); });
  addEventListener('load', () => { medirHz(); marco(); });
  medirHz(); marco();

  // -------------------------------------------------------------------------
  // 10. Vídeos: solo se reproducen cuando se ven
  // -------------------------------------------------------------------------
  const ov = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !quieto) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .15 });
  $$('video[data-vis], .hs video').forEach(v => ov.observe(v));

  // -------------------------------------------------------------------------
  // 11. Arrastre horizontal con ratón (carruseles)
  // -------------------------------------------------------------------------
  $$('[data-arrastre]').forEach(c => {
    let x0 = null, s0 = 0, movido = false;
    c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = c.scrollLeft; movido = false; });
    addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) { movido = true; c.classList.add('arrastrando'); } c.scrollLeft = s0 - d; });
    addEventListener('pointerup', () => { x0 = null; c.classList.remove('arrastrando'); });
    c.addEventListener('click', e => { if (movido) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  // -------------------------------------------------------------------------
  // 12. Caja de luz con anterior / siguiente
  // -------------------------------------------------------------------------
  const caja = $('[data-caja-ver]');
  const fotos = $$('[data-caja]');
  let fi = 0, origen = null;
  const mostrar = k => {
    fi = (k + fotos.length) % fotos.length;
    const b = fotos[fi], im = $('img', caja);
    im.src = b.dataset.caja; im.alt = $('img', b).alt; $('[data-caja-txt]', caja).textContent = $('img', b).alt;
  };
  const abrirCaja = k => { origen = document.activeElement; mostrar(k); caja.hidden = false; requestAnimationFrame(() => caja.classList.add('ver')); $('[data-caja-cerrar]', caja).focus(); document.body.style.overflow = 'hidden'; };
  const cerrarCaja = () => { caja.classList.remove('ver'); document.body.style.overflow = ''; setTimeout(() => { caja.hidden = true; origen?.focus(); }, 400); };
  fotos.forEach((b, k) => b.addEventListener('click', () => abrirCaja(k)));
  $('[data-caja-cerrar]', caja).addEventListener('click', cerrarCaja);
  $('[data-caja-ant]', caja).addEventListener('click', () => mostrar(fi - 1));
  $('[data-caja-sig]', caja).addEventListener('click', () => mostrar(fi + 1));
  caja.addEventListener('click', e => { if (e.target === caja) cerrarCaja(); });
  addEventListener('keydown', e => {
    if (caja.hidden) return;
    if (e.key === 'Escape') cerrarCaja();
    if (e.key === 'ArrowLeft') mostrar(fi - 1);
    if (e.key === 'ArrowRight') mostrar(fi + 1);
  });

  // -------------------------------------------------------------------------
  // 13. Preguntas con apertura suave (y solo una abierta a la vez)
  // -------------------------------------------------------------------------
  $$('[data-pqs]').forEach(g => {
    const todos = $$('details', g);
    todos.forEach(d => {
      const s = $('summary', d), r = $('.pq-r', d);
      s.addEventListener('click', e => {
        if (quieto) return;
        e.preventDefault();
        const abrir = !d.open;
        if (abrir) {
          todos.filter(o => o !== d && o.open).forEach(o => $('summary', o).click());
          d.open = true;
          r.animate([{ height: '0px', opacity: 0 }, { height: r.scrollHeight + 'px', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
        } else {
          r.animate([{ height: r.scrollHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 350, easing: 'ease-in' }).onfinish = () => { d.open = false; };
        }
      });
    });
  });

  // -------------------------------------------------------------------------
  // 14. Propuesta por pasos → WhatsApp
  // -------------------------------------------------------------------------
  $$('[data-prop]').forEach(form => {
    const pasos = $$('.paso', form), etis = $$('.prop-pasos li', form), err = $('[data-error]', form), barra = $('[data-barra]', form);
    const checks = $$('input[name=servicio]', form), tTxt = $('[data-total-txt]', form), tNum = $('[data-total]', form);
    let p = 0, mostrado = 0;
    const pre = new URLSearchParams(location.search).get('servicio');
    if (pre) checks.forEach(c => { if (c.dataset.id === pre) c.checked = true; });
    const animaNum = fin => {
      const ini = mostrado, t0 = performance.now();
      const paso = t => { const k = Math.min(1, (t - t0) / 500); mostrado = Math.round(ini + (fin - ini) * (1 - Math.pow(1 - k, 3))); tNum.textContent = mostrado ? `desde ${mostrado} €` : ''; if (k < 1) requestAnimationFrame(paso); };
      requestAnimationFrame(paso);
    };
    const calc = () => {
      const m = checks.filter(c => c.checked);
      const suma = m.reduce((s, c) => s + (+c.dataset.precio || 0), 0);
      const medida = m.some(c => !+c.dataset.precio);
      tTxt.textContent = !m.length ? 'Elige uno o varios servicios' : `${m.length} ${m.length === 1 ? 'servicio' : 'servicios'}${medida ? (suma ? ' · resto a medida' : ' · a medida') : ''} · orientativo`;
      animaNum(suma);
      if (m.length) err.hidden = true;
    };
    checks.forEach(c => c.addEventListener('change', calc)); calc();
    const ir = n => {
      pasos[p].classList.remove('on'); pasos[p].hidden = true;
      p = n; pasos[p].hidden = false; pasos[p].classList.add('on');
      etis.forEach((e, k) => { e.classList.toggle('on', k === p); e.classList.toggle('hecho', k < p); });
      barra.style.width = ((p + 1) / pasos.length * 100) + '%';
      err.hidden = true;
      if (n > 0) $('input, select', pasos[p])?.focus({ preventScroll: true });
    };
    $$('[data-sig]', form).forEach(b => b.addEventListener('click', () => {
      if (p === 0 && !checks.some(c => c.checked)) { err.textContent = 'Elige al menos un servicio para continuar.'; err.hidden = false; return; }
      ir(p + 1);
    }));
    $$('[data-ant]', form).forEach(b => b.addEventListener('click', () => ir(p - 1)));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = form.nombre.value.trim();
      if (!nombre) { err.textContent = 'Dinos tu nombre para poder saludarte.'; err.hidden = false; form.nombre.focus(); return; }
      const fecha = form.fecha.value ? new Date(form.fecha.value + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'por decidir';
      const l = [
        `Hola Ovidio, soy ${nombre} y me gustaría recibir una propuesta ✨`, '',
        `• Celebración: ${form.celebracion.value}`, `• Fecha: ${fecha}`, `• Zona: ${form.zona.value}`,
        form.invitados.value ? `• Invitados: ${form.invitados.value}` : '', '',
        'Me interesa:', ...checks.filter(c => c.checked).map(c => `— ${c.value}`),
        form.idea.value.trim() ? `\nMi idea: ${form.idea.value.trim()}` : '', '', '¡Gracias!'
      ].filter((x, k, a) => x !== '' || a[k - 1] !== '');
      window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(l.join('\n'))}`, '_blank', 'noopener');
    });
  });

  // -------------------------------------------------------------------------
  // 15. Subnavegación de servicio: marca la sección visible
  // -------------------------------------------------------------------------
  const sub = $('[data-subnav]');
  if (false && sub) {   // sin seguimiento de sección: el submenú ya no acompaña
    const links = $$('a', sub);
    const os = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      const on = links.find(a => a.classList.contains('on'));
      // solo se desplaza la propia barra de enlaces (scrollIntoView movía también la página y la hacía saltar)
      const caja = $('.subnav-in', sub);
      if (on && caja && caja.scrollWidth > caja.clientWidth) caja.scrollTo({ left: on.offsetLeft - (caja.clientWidth - on.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' });
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(a => { const s = $(a.getAttribute('href')); if (s) os.observe(s); });
  }

  // -------------------------------------------------------------------------
  // 16. Pie: la palabra gigante se ilumina donde está el ratón
  // -------------------------------------------------------------------------
  const marca = $('[data-marca]');
  if (false && marca) marca.parentElement.addEventListener('mousemove', e => {
    const r = marca.getBoundingClientRect();
    marca.style.setProperty('--px', (e.clientX - r.left) + 'px');
    marca.style.setProperty('--py', (e.clientY - r.top) + 'px');
  });
})();
