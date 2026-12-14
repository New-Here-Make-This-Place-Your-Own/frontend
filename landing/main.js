/* New Here landing page: motion and the small interactive demos. No dependencies. */
{
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Nav border once the page scrolls */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* The pulsing atlas: turning meridians, rippling rings, pinging pins and an orbiting explorer */
  const atlas = $('#atlas');
  const mers = $$('.mer', atlas);
  const rings = $$('.ring', atlas);
  const pings = $$('.ping', atlas);
  const explorer = $('#explorer');
  const tilt = (-18 * Math.PI) / 180;
  const drawAtlas = (t) => {
    const spin = (t / 9000) % 1;
    const pulse = (t / 3000) % 1;
    const orbit = (t / 10000) % 1;
    mers.forEach((m, i) => m.setAttribute('rx', (78 * Math.abs(Math.sin(Math.PI * (spin + i * 0.25)))).toFixed(2)));
    rings.forEach((r, i) => {
      const p = (pulse + i * 0.5) % 1;
      r.setAttribute('r', (80 + p * 36).toFixed(2));
      r.setAttribute('opacity', (0.6 * (1 - p)).toFixed(3));
    });
    pings.forEach((c, i) => {
      const p = (pulse + i * 0.4) % 1;
      c.setAttribute('r', (5 + p * 10).toFixed(2));
      c.setAttribute('opacity', (1 - p).toFixed(3));
    });
    const a = 2 * Math.PI * orbit;
    const x = 108 * Math.cos(a), y = 30 * Math.sin(a);
    explorer.setAttribute('transform', `translate(${(120 + x * Math.cos(tilt) - y * Math.sin(tilt)).toFixed(2)} ${(120 + x * Math.sin(tilt) + y * Math.cos(tilt)).toFixed(2)})`);
  };
  let atlasOn = true;
  const atlasObs = new IntersectionObserver(([e]) => { atlasOn = e.isIntersecting; }, { threshold: 0 });
  atlasObs.observe(atlas);
  const loop = (t) => { if (atlasOn) drawAtlas(t); requestAnimationFrame(loop); };
  if (reduced) drawAtlas(1500); else requestAnimationFrame(loop);

  /* Hero parallax: each layer leans toward the pointer by its own depth */
  const art = $('#heroArt');
  const layers = $$('.layer', art);
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    $('.hero').addEventListener('pointermove', (e) => {
      const r = art.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      layers.forEach((l) => { const d = +l.dataset.depth; l.style.transform = `translate(${(-dx * d).toFixed(1)}px, ${(-dy * d).toFixed(1)}px)`; });
    });
    $('.hero').addEventListener('pointerleave', () => layers.forEach((l) => { l.style.transform = ''; }));
  }

  /* Quest deck: flip through sample quests, as on the Today screen */
  const icons = {
    arch: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>',
    food: '<path d="M3 10h18l-2 10H5zM7 10l3-6M17 10l-3-6M9 14v3M15 14v3"/>',
    nature: '<path d="M5 19C5 9 12 4 20 4c0 8-5 15-15 15Zm0 0 8-8"/>',
    art: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="16" cy="10" r="1.3"/><path d="M12 21a2.5 2.5 0 0 1 0-5h3"/>',
    photo: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  };
  const quests = [
    { cat: 'Architecture', ico: 'arch', t: ['#EFEBFF', '#D3C8FF'], ci: '#4B2FD9', left: '5h 0m left', text: 'Find a doorway painted a colour you have never noticed before.' },
    { cat: 'Food & markets', ico: 'food', t: ['#FFEDE4', '#FFC9B2'], ci: '#A8360A', left: '5h 0m left', text: 'Buy one thing at a market stall you have never tried.' },
    { cat: 'Photography', ico: 'photo', t: ['#E6F2FF', '#C4E0FF'], ci: '#1A57B5', left: '5h 0m left', text: 'Sit somewhere new for ten minutes and listen.' },
    { cat: 'Art', ico: 'art', t: ['#FFE8F2', '#FFC2DC'], ci: '#A3155A', left: '5h 0m left', text: 'Find a mural or sign painted by hand, and look for the artist’s mark.' },
    { cat: 'Nature', ico: 'nature', t: ['#E3F9EE', '#BDEFD5'], ci: '#146C40', left: '5h 0m left', text: 'Find the oldest tree on a street you walk every week.' },
  ];
  const deck = $('#deck');
  deck.innerHTML = quests.map((q, i) => `
    <article class="qcard" data-i="${i}" style="--t1:${q.t[0]};--t2:${q.t[1]};--ci:${q.ci}" aria-hidden="${i ? 'true' : 'false'}">
      <div class="q-meta"><span>${q.cat}</span><span>${q.left}</span>
        <div class="q-ico"><svg viewBox="0 0 24 24">${icons[q.ico]}</svg></div></div>
      <h3>${q.text}</h3>
      <p class="done"></p>
    </article>`).join('');
  const cards = $$('.qcard', deck);
  let top = 0;
  const layout = () => cards.forEach((c, i) => {
    const pos = (i - top + cards.length) % cards.length;
    c.dataset.pos = String(Math.min(pos, 3));
    c.setAttribute('aria-hidden', pos ? 'true' : 'false');
  });
  layout();
  let busy = false;
  $('#flip').addEventListener('click', () => {
    if (busy) return;
    busy = true;
    const c = cards[top];
    $('.done', c).textContent = '';
    c.classList.add('out');
    setTimeout(() => {
      c.classList.remove('out', 'go');
      top = (top + 1) % cards.length;
      layout();
      busy = false;
    }, reduced ? 0 : 420);
  });
  $('#onIt').addEventListener('click', () => {
    const c = cards[top];
    c.classList.add('go');
    $('.done', c).textContent = 'Nice. Snap it when you find it, and it goes on your map.';
    setTimeout(() => c.classList.remove('go'), 650);
  });
  addEventListener('keydown', (e) => {
    if (!deck.matches(':hover') && !deck.parentElement.contains(document.activeElement)) return;
    if (e.key === 'ArrowRight') $('#flip').click();
  });

  /* Map moods and the fog you can sweep away */
  const moods = [
    { id: 'mist', name: 'Mist', plus: false, fog: '#FBFAFF', puff: '#E9E4FF', line: '#B9A9FF', desc: 'Clean lilac streets under a bright morning haze.' },
    { id: 'night', name: 'Night', plus: false, fog: '#1A1533', puff: '#2C2452', line: '#5FD9A5', desc: 'Streetlights, lit windows and a moonlit sea under smoky, starry fog.' },
    { id: 'sorbet', name: 'Sorbet', plus: true, fog: '#FFE3EE', puff: '#FFF3F8', line: '#FF9A6B', desc: 'A pastel toy town of 2.5D blocks and lollipop trees under candy-floss fog.' },
    { id: 'blueprint', name: 'Blueprint', plus: true, fog: '#2B50C2', puff: '#4A6BD3', line: '#FFFFFF', desc: 'An architect’s plan with hatched buildings and numbered landmarks under tracing paper.' },
    { id: 'neon', name: 'Neon Tide', plus: true, fog: '#0B0B14', puff: '#1A1030', line: '#FF2BD6', desc: 'Glowing roads, wireframe towers and hologram landmarks under dark static.' },
    { id: 'jungle', name: 'Jungle', plus: true, fog: '#E5F3DA', puff: '#F4FBEE', line: '#2FBF7A', desc: 'An explorer’s field map with trails, canopy and inked stamps under rainforest mist.' },
  ];
  const lock = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const band = $('#map');
  const moodsEl = $('#moods');
  moodsEl.innerHTML = moods.map((m) => `
    <button type="button" class="mood" role="radio" id="mood-${m.id}" data-id="${m.id}" aria-checked="false">
      <span class="sw" style="background:${m.fog};--b:${m.line}"></span>
      <span class="nm">${m.name}${m.plus ? lock : ''}</span>
    </button>`).join('');
  // Preload the mood screens so switching is instant
  moods.forEach((m) => { const i = new Image(); i.src = `img/map-${m.id}.webp`; });

  const img = $('#mapImg');
  const canvas = $('#fog');
  const ctx = canvas.getContext('2d');
  const hint = $('#fogHint');
  let mood = moods[1];
  let dpr = 1;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // Fog covers the map only, between the app's top bar and tab bar
  const fogBand = () => ({ top: canvas.height * 0.16, bottom: canvas.height * 0.87 });
  const paintFog = () => {
    const w = canvas.width, h = canvas.height;
    const { top, bottom } = fogBand();
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, top - 20 * dpr, 0, bottom + 20 * dpr);
    g.addColorStop(0, mood.fog + '00');
    g.addColorStop(0.06, mood.fog + 'F0');
    g.addColorStop(0.94, mood.fog + 'F0');
    g.addColorStop(1, mood.fog + '00');
    ctx.fillStyle = g;
    ctx.fillRect(0, top - 20 * dpr, w, bottom - top + 40 * dpr);
    seed = 7;
    for (let i = 0; i < 46; i++) {
      const x = rand() * w, y = top + rand() * (bottom - top), r = (30 + rand() * 70) * dpr;
      const p = ctx.createRadialGradient(x, y, 0, x, y, r);
      p.addColorStop(0, mood.puff + 'CC');
      p.addColorStop(1, mood.puff + '00');
      ctx.fillStyle = p;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    paintFog();
  };
  const clear = (x, y, r = 46) => {
    const { top, bottom } = fogBand();
    if (y < top - 30 * dpr || y > bottom + 30 * dpr) return;
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * dpr);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.55, 'rgba(0,0,0,.7)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * dpr, 0, Math.PI * 2); ctx.fill();
  };
  let last = null;
  const sweep = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
    if (last) {
      const steps = Math.ceil(Math.hypot(x - last[0], y - last[1]) / (12 * dpr));
      for (let s = 1; s <= steps; s++) clear(last[0] + ((x - last[0]) * s) / steps, last[1] + ((y - last[1]) * s) / steps);
    } else clear(x, y);
    last = [x, y];
    hint.style.opacity = '0';
  };
  let down = false;
  canvas.addEventListener('pointerdown', (e) => { down = true; last = null; canvas.setPointerCapture(e.pointerId); sweep(e); });
  canvas.addEventListener('pointermove', (e) => { if (down || e.pointerType === 'mouse') sweep(e); });
  canvas.addEventListener('pointerup', () => { down = false; last = null; });
  canvas.addEventListener('pointerleave', () => { last = null; });

  // A short demo sweep the first time the map comes into view
  let demoed = false;
  const demo = () => {
    if (demoed || reduced) return;
    demoed = true;
    const w = canvas.width, h = canvas.height;
    const pts = [[0.2, 0.3], [0.45, 0.38], [0.62, 0.3], [0.7, 0.48], [0.5, 0.58], [0.35, 0.7]];
    let i = 0, t = 0;
    const step = () => {
      const a = pts[i], b = pts[i + 1];
      if (!b) return;
      clear((a[0] + (b[0] - a[0]) * t) * w, (a[1] + (b[1] - a[1]) * t) * h, 40);
      t += 0.08;
      if (t >= 1) { t = 0; i++; }
      requestAnimationFrame(step);
    };
    setTimeout(() => requestAnimationFrame(step), 400);
  };
  const mapObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) demo(); }, { threshold: 0.5 });
  mapObs.observe(canvas);

  const setMood = (id, focus = false) => {
    mood = moods.find((m) => m.id === id) || moods[1];
    band.dataset.mood = mood.id;
    $('#moodDesc').textContent = mood.desc;
    $$('.mood', moodsEl).forEach((b) => {
      const on = b.dataset.id === mood.id;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    img.style.opacity = '0';
    setTimeout(() => {
      img.src = `img/map-${mood.id}.webp`;
      img.alt = `The New Here map in the ${mood.name} mood`;
      img.style.opacity = '1';
    }, reduced ? 0 : 200);
    paintFog();
    demoed = false;
    if (canvas.getBoundingClientRect().top < innerHeight) demo();
  };
  moodsEl.addEventListener('click', (e) => { const b = e.target.closest('.mood'); if (b) setMood(b.dataset.id); });
  moodsEl.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = moods.indexOf(mood);
    setMood(moods[(i + d + moods.length) % moods.length].id, true);
  });
  const sizeObs = new ResizeObserver(size);
  sizeObs.observe(canvas);
  setMood('night');

  /* Passport stamps press in when they reach the screen */
  const stamps = $('.stamps');
  const stampObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { stamps.classList.add('in'); stampObs.disconnect(); } }, { threshold: 0.6 });
  stampObs.observe(stamps);

  /* Curator Quest: a week plays out and hints unlock on days 2, 4 and 6 */
  const wk = $('#wk');
  const left = $('#left');
  const hints = $$('#hints li');
  const showDay = (day, fresh) => {
    wk.style.width = `${(Math.min(day, 7) / 7) * 100}%`;
    const d = Math.max(0, 7 - Math.floor(day));
    left.textContent = d === 1 ? '1 day left' : `${d} days left`;
    hints.forEach((h) => {
      const open = day >= +h.dataset.day;
      if (open && h.classList.contains('locked') && fresh) { h.classList.add('fresh'); setTimeout(() => h.classList.remove('fresh'), 700); }
      h.classList.toggle('locked', !open);
    });
  };
  if (reduced) showDay(7, false);
  else {
    let weekOn = false;
    const weekObs = new IntersectionObserver(([e]) => { weekOn = e.isIntersecting; }, { threshold: 0.3 });
    weekObs.observe($('#riddle'));
    let day = 0;
    showDay(0, false);
    setInterval(() => {
      if (!weekOn) return;
      day = day >= 7.5 ? 0 : day + 0.25;
      showDay(day, true);
    }, 260);
  }

  /* Early access form. Set data-endpoint on the form to a URL that accepts a JSON POST. */
  const form = $('#joinForm');
  const msg = $('#formMsg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('#email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'That email doesn’t look quite right.'; return; }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) { msg.textContent = 'Sign-ups open soon. Check back shortly.'; return; }
    msg.textContent = 'One moment…';
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      if (!r.ok) throw new Error(String(r.status));
      msg.textContent = 'You’re on the list. See you out there.';
      form.reset();
    } catch {
      msg.textContent = 'That didn’t go through. Please try again in a moment.';
    }
  });
}
