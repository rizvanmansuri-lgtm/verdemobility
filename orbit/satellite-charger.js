(() => {
  const root = document.querySelector('.vm-orbit-page');
  if (!root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const calm = false; // animations always run; the slider and the demo have pause buttons

  // hero slider
  const slides = $$('.slide'), dots = $$('.s-dots button'), sCap = $('.s-cap');
  let si = 0, st;
  function go(n) {
    si = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('on', i === si));
    dots.forEach((d, i) => d.setAttribute('aria-current', i === si));
    sCap.textContent = slides[si].querySelector('figcaption').textContent;
  }
  let autoOn = true;
  function play() { clearInterval(st); if (autoOn) st = setInterval(() => go(si + 1), 6500); }
  $('.s-prev').onclick = () => { go(si - 1); play(); };
  $('.s-next').onclick = () => { go(si + 1); play(); };
  dots.forEach((d, i) => d.onclick = () => { go(i); play(); });
  const hero = $('.slider');
  hero.addEventListener('mouseenter', () => clearInterval(st));
  hero.addEventListener('mouseleave', play);
  let sx = null;
  hero.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  hero.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) { go(si + (dx < 0 ? 1 : -1)); play(); }
  });
  const sp = $('.s-pause');
  sp.onclick = () => {
    autoOn = !autoOn; sp.setAttribute('aria-pressed', !autoOn); sp.textContent = autoOn ? '❚❚' : '▶';
    sp.setAttribute('aria-label', autoOn ? 'Pause slideshow' : 'Play slideshow');
    hero.classList.toggle('paused', !autoOn); play();
  };
  play();

  // load-balancing simulation (22 s loop)
  (() => {
    const NS = 'http://www.w3.org/2000/svg', GX = 300, GY = 82;
    const layer = $('#simLayer'), rows = $('#simRows'), pk = $('#simPk'), cap = $('#simCap'), sl = $('#simSl');
    const C = [
      { n: '1F · 3-pin', cap: 3.3, x: 130, y: 150, ct: 218, by: 138, col: '#c0392b', on: 1 },
      { n: '1F · Gun 1', cap: 7.5, x: 290, y: 150, ct: 218, by: 132, col: '#2d6cb5', on: 1, gun: 1 },
      { n: '1F · Gun 2', cap: 7.5, x: 450, y: 150, ct: 218, by: 126, col: '#8e8e93', on: 1, gun: 1 },
      { n: 'Basement · 3-pin 1', cap: 3.3, x: 130, y: 295, ct: 366, by: 283, col: '#2e8b57', on: 1 },
      { n: 'Basement · 3-pin 2', cap: 3.3, x: 290, y: 295, ct: 366, by: 277, col: '#f08a24', on: 0, e: 1 },
      { n: 'Basement · Gun 3', cap: 7.5, x: 450, y: 295, ct: 366, by: 271, col: '#7b4fb3', on: 0, e: 2, gun: 1 }
    ];
    const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || layer).appendChild(e); return e; };
    C.forEach(c => {
      c.val = 0; c.ph = 0; c.plug = !!c.on && !c.e; c.act = !!c.on;
      c.br = el('path', { d: `M30 ${c.by} H${c.x} V${c.y}`, fill: 'none', stroke: 'var(--pw)', 'stroke-dasharray': '7 6' });
      c.dl = el('line', { x1: GX, y1: GY, x2: c.x, y2: c.y, stroke: 'var(--net)', 'stroke-width': 1.2, 'stroke-dasharray': '2 4', opacity: .45 });
      c.cb = el('line', { x1: c.x, y1: c.y + 35, x2: c.x, y2: c.ct, stroke: 'var(--pw)', 'stroke-width': 3, 'stroke-dasharray': '6 5' });
      el('rect', { x: c.x - 16, y: c.y, width: 32, height: 35, rx: 6, fill: '#2b3338' });
      c.led = el('circle', { cx: c.x, cy: c.y + 9, r: 3.5, fill: '#555' });
      el('rect', { x: c.x - 8, y: c.y + 17, width: 16, height: 10, rx: 2, fill: '#1a2024' });
      if (c.gun) el('path', { d: `M${c.x + 16} ${c.y + 14} q10 0 8 14`, fill: 'none', stroke: '#2b3338', 'stroke-width': 3 });
      const t = el('text', { x: c.x + 26, y: c.y + 12, 'font-size': 10, class: 'sim-max' });
      t.textContent = (c.gun ? 'Gun ' : '3-pin ') + '· max ' + c.cap + ' kW';
      c.tx = el('text', { x: c.x + 26, y: c.y + 30, 'font-size': 13, 'font-weight': 700 });
      c.car = el('g', {});
      el('rect', { x: -40, y: 0, width: 80, height: 26, rx: 10, fill: c.col }, c.car);
      el('rect', { x: -20, y: -9, width: 40, height: 14, rx: 6, fill: c.col }, c.car);
      el('rect', { x: -14, y: -6, width: 28, height: 8, rx: 3, fill: '#0b1a2a', opacity: .5 }, c.car);
      el('circle', { cx: -24, cy: 27, r: 6, fill: '#222' }, c.car); el('circle', { cx: 24, cy: 27, r: 6, fill: '#222' }, c.car);
      c.row = document.createElement('div'); c.row.className = 'sim-row';
      c.row.innerHTML = `<span>${c.n}</span><div class="sim-bar"><i></i></div><b>0.0</b>`;
      rows.appendChild(c.row);
    });
    const dots = C.map(() => el('circle', { r: 4, fill: 'var(--net)', opacity: 0 }, pk));
    let limit = 25;
    const paint = () => sl.style.setProperty('--p', (sl.value - sl.min) / (sl.max - sl.min) * 100 + '%'); paint();
    sl.oninput = () => { paint(); limit = +sl.value; $('#simLv').textContent = limit; $('#simLv2').textContent = limit; };
    const ease = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
    const setCap = s => { if (cap.textContent !== s) cap.textContent = s; };
    const dot = (d, x1, y1, x2, y2, p) => {
      if (p < 0 || p > 1) { d.setAttribute('opacity', 0); return; }
      d.setAttribute('opacity', 1); d.setAttribute('cx', x1 + (x2 - x1) * p); d.setAttribute('cy', y1 + (y2 - y1) * p);
    };
    const E = C[4], F = C[5], riser = $('#simRiserF');
    let last = null, clock = 0, raf = 0, running = false, visible = false, paused = false;
    function frame(now) {
      if (last === null) last = now;
      const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
      const t = calm ? 16 : clock % 22; let ex = 680, fx = 680;
      if (t >= 3 && t < 21.5) ex = t < 6 ? 680 - 390 * ease((t - 3) / 3) : (t < 19.5 ? 290 : 290 + 390 * ease((t - 19.5) / 2));
      if (t >= 10 && t < 21) fx = t < 13 ? 680 - 230 * ease((t - 10) / 3) : (t < 19 ? 450 : 450 + 230 * ease((t - 19) / 2));
      E.plug = t >= 6 && t < 19.5; E.act = t >= 7 && t < 19; F.plug = t >= 13 && t < 19; F.act = t >= 14.2 && t < 19;
      let s = 0; C.forEach(c => { if (c.act) s += c.cap; });
      const sm = s.toFixed(1), ok = s <= limit + 1e-9, pct = Math.round(limit / s * 100);
      if (t < 3) setCap(`4 vehicles are charging at full power: ${sm} kW of ${limit} kW.`);
      else if (t < 6) setCap('A 5th vehicle arrives in the basement.');
      else if (t < 7) setCap('Plugged in. The charger reports to the Orbit gateway.');
      else if (t < 10) setCap(ok ? `Setpoints sent. The 5 chargers want ${sm} kW, which fits, so all run at full power.` : `The 5 chargers want ${sm} kW, above the limit. The gateway scales down every charger to ${pct}% of its maximum to stay within ${limit} kW.`);
      else if (t < 13) setCap('A 6th vehicle arrives, on a 7.5 kW gun charger.');
      else if (t < 14.2) setCap('Plugged in. The charger reports to the Orbit gateway.');
      else if (t < 19) setCap(ok ? `The 6 chargers want ${sm} kW, which fits, so none is throttled.` : `The 6 chargers want ${sm} kW, above the ${limit} kW limit. The gateway scales down every charger, 3-pin and gun, to ${pct}% of its maximum.`);
      else setCap('Vehicles leave. Power is shared between fewer chargers again.');
      let d = 0; C.forEach(c => { if (c.act) d += c.cap; });
      const k = d > limit ? limit / d : 1; C.forEach(c => { c.tg = c.act ? c.cap * k : 0; });
      let tot = 0;
      C.forEach(c => {
        c.val += (c.tg - c.val) * Math.min(1, dt * 3); tot += c.val;
        if (!calm) c.ph -= dt * (6 + c.val * 5);
        const vis = c.e === 1 ? ex : (c.e === 2 ? fx : c.x);
        c.car.setAttribute('transform', `translate(${vis},${c.ct})`);
        c.car.setAttribute('opacity', (!c.e || vis < 640) ? 1 : 0);
        c.cb.setAttribute('opacity', c.plug ? 1 : 0); c.cb.setAttribute('stroke-dashoffset', c.ph); c.cb.setAttribute('stroke-width', 1.5 + c.val * .5);
        c.br.setAttribute('stroke-width', 1 + c.val * .6); c.br.setAttribute('stroke-dashoffset', c.ph); c.br.setAttribute('opacity', c.val > .05 ? 1 : .25);
        c.led.setAttribute('fill', c.act ? '#3cb648' : (c.plug ? '#e0b02f' : '#555'));
        c.tx.textContent = c.act || c.val > .05 ? c.val.toFixed(1) + ' kW' : (c.plug ? 'Connecting' : 'Free');
        c.row.classList.toggle('sim-off', !c.act && c.val < .05);
        c.row.querySelector('i').style.width = (c.val / 7.5 * 100) + '%'; c.row.querySelector('b').textContent = c.val.toFixed(1);
      });
      riser.setAttribute('stroke-dashoffset', C[0].ph); riser.setAttribute('stroke-width', 2 + tot * .25);
      $('#simTv').textContent = tot.toFixed(1);
      const b = $('#simTb'); b.style.width = Math.min(100, tot / limit * 100) + '%'; b.style.background = tot > limit * .97 ? 'var(--warn)' : 'var(--g)';
      dots.forEach((dd, i) => {
        const c = C[i]; let p = -1;
        if (i === 4 && t >= 6.3 && t < 7) dot(dd, c.x, c.y, GX, GY, (t - 6.3) / .7);
        else if (i === 5 && t >= 13.3 && t < 14) dot(dd, c.x, c.y, GX, GY, (t - 13.3) / .7);
        else { if (i < 5 && t >= 7.2 && t < 8.2) p = t - 7.2; if (t >= 14.2 && t < 15.2) p = t - 14.2; dot(dd, GX, GY, c.x, c.y, p); }
      });
    }
    const loop = now => { frame(now); if (running) raf = requestAnimationFrame(loop); };
    const sync = () => {
      const want = visible && !paused;
      if (want && !running) { running = true; last = null; raf = requestAnimationFrame(loop); }
      else if (!want && running) { running = false; cancelAnimationFrame(raf); }
    };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }, { threshold: 0.1 }).observe($('.sim-wrap'));
    const pb = $('.sim-pause');
    pb.onclick = () => { paused = !paused; pb.setAttribute('aria-pressed', paused); pb.textContent = paused ? 'Play' : 'Pause'; sync(); };
    sl.addEventListener('input', () => { if (!running) requestAnimationFrame(frame); });
  })();

  // reveal on scroll
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$('h2, .card, .scene, .why, .ds-card, .flow, .app, .calc>div, .faq details').forEach((el, i) => {
      el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el);
    });
  }

  // card spotlight
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--x', e.clientX - r.left + 'px');
    c.style.setProperty('--y', e.clientY - r.top + 'px');
  }));

  // section nav
  const links = $$('.subnav a');
  function onScroll() {
    let current;
    links.forEach(a => { if ($(a.hash).getBoundingClientRect().top < innerHeight * 0.4) current = a; });
    links.forEach(a => a.classList.toggle('on', a === current));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // traced system flow: auto-plays until the visitor picks a step
  const nodes = $$('.flow b, .flow i'); // app, cms, link, gateway, mesh, chargers
  const groups = [[0, 1], [1, 2, 3], [3, 4, 5, 6, 7, 8]];
  const steps = $$('.steps button');
  let step = 0, timer;
  function trace(s) {
    step = s;
    $$('.explain p').forEach((p, i) => p.hidden = i !== s);
    steps.forEach((b, i) => b.setAttribute('aria-pressed', i === s));
    nodes.forEach((el, i) => {
      el.classList.toggle('lit', groups[s].includes(i));
      el.classList.toggle('dim', !groups[s].includes(i));
    });
  }
  steps.forEach((b, i) => b.onclick = () => { clearInterval(timer); trace(i); });
  trace(0);
  if (!calm) timer = setInterval(() => trace((step + 1) % 3), 4500);

  // datasheet tabs
  const tabs = $$('.ds-tabs [role=tab]');
  function pick(n) {
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', i === n);
      t.tabIndex = i === n ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = i !== n;
    });
  }
  tabs.forEach((t, i) => {
    t.onclick = () => pick(i);
    t.onkeydown = e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const n = (i + d + tabs.length) % tabs.length;
      pick(n); tabs[n].focus();
    };
  });

  // why explorer: autoplays while on screen, stops once the visitor chooses
  const why = $('.why'), wb = $$('.why-list button'), wv = $$('.why-view');
  let cur = 0, auto = !calm;
  function show(n) {
    cur = n;
    wb.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    wv.forEach((v, i) => v.classList.toggle('on', i === n));
  }
  wb.forEach((b, i) => b.onclick = () => { auto = false; why.classList.remove('playing'); show(i); });
  why.addEventListener('animationend', e => { if (auto && e.animationName === 'vmbar') show((cur + 1) % wb.length); });
  new IntersectionObserver(es => why.classList.toggle('playing', auto && es[0].isIntersecting), { threshold: 0.3 }).observe(why);

  // datasheet gateway gallery
  const gal = $('.gal');
  if (gal) gal.querySelectorAll('.thumbs button').forEach(b => b.onclick = () => {
    const m = gal.querySelector('.main');
    m.src = b.dataset.src;
    gal.querySelectorAll('.thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });

  // power calculator
  (() => {
    const g = id => document.getElementById(id), ins = ['cN2', 'cN3', 'cSup'].map(g);
    function calc() {
      const n2 = +g('cN2').value, n3 = +g('cN3').value, sup = +g('cSup').value;
      ins.forEach(i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'));
      g('oN2').textContent = n2; g('oN3').textContent = n3; g('oSup').textContent = sup + ' kW';
      const load = n2 * 7.5 + n3 * 3.3, share = load ? Math.min(1, sup / load) : 1, bays = n2 + n3;
      g('rLoad').textContent = load.toFixed(1);
      g('rShare').textContent = Math.round(share * 100) + '%';
      const top = Math.max(load, sup, 1);
      g('bSup').style.width = sup / top * 100 + '%';
      g('bLoad').style.width = load / top * 100 + '%';
      g('bLoad').classList.toggle('over', load > sup);
      g('rMsg').textContent = !bays ? 'Add some bays to see the result.'
        : share >= 1 ? `Your ${sup} kW supply covers all ${bays} bays at full power at the same time.`
        : `If every bay charged at once, smart load balancing would give each bay about ${Math.round(share * 100)}% of its maximum (${(7.5 * share).toFixed(1)} kW per Type 2 bay, ${(3.3 * share).toFixed(1)} kW per BharatAC bay). Without it you would need ${load.toFixed(1)} kW of supply.`;
      g('rCta').href = 'mailto:info@verdemobility.com?subject=' + encodeURIComponent('VM Orbit Gateway quote') +
        '&body=' + encodeURIComponent(`Type 2 bays: ${n2}\nBharatAC bays: ${n3}\nSupply available for charging: ${sup} kW`);
    }
    ins.forEach(i => i.addEventListener('input', calc)); calc();
  })();
})();
