(() => {
  const root = document.querySelector('.vm-orbit-page');
  if (!root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // live load-sharing demo
  const map = $('.map'), svg = $('.map svg'), cap = $('#cap'), num = $('#num');
  const NS = 'http://www.w3.org/2000/svg';
  let on = new Set([0, 2, 5]), touched = false;
  svg.setAttribute('viewBox', '0 0 100 100');
  function build() {
    svg.innerHTML = ''; $$('.bay').forEach(b => b.remove());
    const n = +num.value;
    on = new Set([...on].filter(i => i < n));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      const x = 50 + 40 * Math.cos(a), y = 50 + 40 * Math.sin(a);
      const line = document.createElementNS(NS, 'line');
      Object.entries({ x1: 50, y1: 50, x2: x, y2: y }).forEach(([k, v]) => line.setAttribute(k, v));
      svg.append(line);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'bay';
      b.style.left = x + '%'; b.style.top = y + '%';
      b.onclick = () => { touched = true; on.has(i) ? on.delete(i) : on.add(i); update(); };
      map.append(b);
    }
    update();
  }
  function update() {
    const total = +cap.value, active = on.size;
    const each = active ? Math.min(7.5, total / active) : 0;
    $$('.bay').forEach((b, i) => {
      const live = on.has(i);
      b.setAttribute('aria-pressed', live);
      b.setAttribute('aria-label', `Bay ${i + 1}, ${live ? 'charging' : 'free'}`);
      b.innerHTML = live ? `⚡<br>${each.toFixed(1)}` : `Bay<br>${i + 1}`;
      svg.children[i].classList.toggle('live', live);
    });
    // pointer on the first free bay until the visitor taps one
    const free = $$('.bay').findIndex((b, i) => !on.has(i));
    $$('.bay').forEach((b, i) => b.classList.toggle('hint', !touched && i === free));
    $('#capOut').textContent = total + ' kW';
    $('#numOut').textContent = num.value;
    $('#act').textContent = active;
    $('#each').textContent = each.toFixed(1);
    $('.meter span').style.width = (each * active / total) * 100 + '%';
    $('#used').textContent = `${(each * active).toFixed(1)} of ${total} kW in use`;
  }
  cap.oninput = update; num.oninput = build; build();

  // rotating headline word
  const words = ['every bay.', 'apartments.', 'offices.', 'hotels.'], swap = $('.swap');
  let w = 0;
  if (!calm) setInterval(() => {
    swap.classList.add('out');
    setTimeout(() => { swap.textContent = words[++w % words.length]; swap.classList.remove('out'); }, 300);
  }, 2600);

  // reveal on scroll
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    $$('h2, .card, .scene, .why, .ds-card, .flow, #fits .split').forEach((el, i) => {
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
})();
