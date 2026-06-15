/* ================================================
   VSME — Premium JS v2.0
   Canvas · Typed · Counters · 3D Tilt · Reveal
================================================ */

/* ===== PAGE LOADER ===== */
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => loader.classList.add('hidden'), 900);
    setTimeout(() => loader.remove(), 1600);
  }
});

/* ===== HERO CANVAS BACKGROUND ===== */
(function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Multiple animated chart lines
  const lines = Array.from({ length: 5 }, (_, i) => ({
    points: [],
    color: i === 0
      ? 'rgba(201,162,39,0.7)'
      : i === 1
      ? 'rgba(201,162,39,0.25)'
      : i === 2
      ? 'rgba(34,197,94,0.2)'
      : i === 3
      ? 'rgba(239,68,68,0.15)'
      : 'rgba(255,255,255,0.06)',
    speed: 0.4 + i * 0.2,
    amplitude: 40 + i * 25,
    frequency: 0.008 + i * 0.003,
    phase: i * 1.2,
    yBase: (canvas.height / 5) * (i + 0.5) + (i - 2) * 30,
    width: i === 0 ? 2 : 1,
  }));

  let t = 0;
  // Particles
  const particles = Array.from({ length: 35 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2 + 0.5,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    a: Math.random() * 0.4 + 0.05,
  }));

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw chart lines
    lines.forEach(line => {
      ctx.beginPath();
      ctx.strokeStyle = line.color;
      ctx.lineWidth = line.width;
      ctx.shadowColor = line === lines[0] ? 'rgba(201,162,39,0.4)' : 'transparent';
      ctx.shadowBlur = line === lines[0] ? 12 : 0;

      const pts = [];
      for (let x = 0; x <= w; x += 4) {
        const noise = Math.sin(x * line.frequency + t * line.speed + line.phase)
                    + Math.sin(x * line.frequency * 2.3 + t * line.speed * 0.7)
                    + Math.sin(x * line.frequency * 0.5 + t * line.speed * 1.3) * 0.5;
        const y = (line.yBase || h / 2) + noise * line.amplitude;
        pts.push([x, y]);
      }
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i+1][0]) / 2;
        const my = (pts[i][1] + pts[i+1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    // Candlestick-like marks on main line
    if (t % 2 < 0.02) { /* skip */ }
    for (let x = 80; x < w; x += 120) {
      const y = (h / 2) + Math.sin(x * 0.009 + t * 0.4) * 50;
      const isUp = Math.sin(x * 0.05 + t * 0.1) > 0;
      const color = isUp ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)';
      const barH = 14 + Math.abs(Math.sin(x + t)) * 10;
      ctx.fillStyle = color;
      ctx.fillRect(x - 4, y - barH / 2, 8, barH);
      // wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y - barH); ctx.lineTo(x, y - barH / 2);
      ctx.moveTo(x, y + barH / 2); ctx.lineTo(x, y + barH);
      ctx.stroke();
    }

    // Particles
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,162,39,${p.a})`;
      ctx.fill();
    });

    // Grid dots
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let gx = 0; gx < w; gx += 60) {
      for (let gy = 0; gy < h; gy += 60) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    t += 0.015;
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ===== TYPED TEXT EFFECT ===== */
(function initTyped() {
  const el = document.querySelector('.typed-text');
  if (!el) return;
  const phrases = [
    'Price Action Trading',
    'Risk Management First',
    'IF–THEN Scenario Planning',
    'Live 8:40 AM Analysis',
    'Army Discipline System',
    'Market Structure Reading',
    'No Signals. Only System.',
    'Options & F&O Training',
  ];
  let phraseIdx = 0, charIdx = 0, deleting = false;

  function tick() {
    const current = phrases[phraseIdx];
    if (!deleting) {
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) { deleting = true; setTimeout(tick, 2400); return; }
    } else {
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) { deleting = false; phraseIdx = (phraseIdx + 1) % phrases.length; }
    }
    setTimeout(tick, deleting ? 55 : 90);
  }
  tick();
})();

/* ===== NAVBAR GLASS ON SCROLL ===== */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const update = () => navbar.classList.toggle('glass', window.scrollY > 60);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ===== MOBILE NAV TOGGLE ===== */
(function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const menu   = document.getElementById('navMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  menu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
})();

/* ===== ACTIVE NAV LINK ===== */
(function setActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '/' && href === '/')) link.classList.add('active');
  });
})();

/* ===== COUNTER ANIMATION ===== */
function animateCounter(el, target, duration = 1800, suffix = '') {
  const start = performance.now();
  const isFloat = target % 1 !== 0;
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const val = eased * target;
    el.textContent = (isFloat ? val.toFixed(1) : Math.round(val)) + suffix;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = (isFloat ? target.toFixed(1) : target) + suffix;
  };
  requestAnimationFrame(update);
}

/* ===== SCROLL REVEAL + COUNTER TRIGGER ===== */
(function initScrollReveal() {
  const counterEls = document.querySelectorAll('.count-up');
  const revealEls  = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || entry.target.dataset.done) return;
      entry.target.dataset.done = '1';
      const target = parseFloat(entry.target.dataset.target || '0');
      const suffix = entry.target.dataset.suffix || '';
      animateCounter(entry.target, target, 2000, suffix);
    });
  }, { threshold: 0.5 });

  counterEls.forEach(el => counterObs.observe(el));

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObs.observe(el));
})();

/* ===== 3D TILT ON CARDS ===== */
(function initTilt() {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `perspective(800px) rotateY(${dx * 8}deg) rotateX(${-dy * 8}deg) translateZ(6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) translateZ(0)';
      card.style.transition = 'transform 0.5s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease';
    });
  });
})();

/* ===== MARKET STATUS ===== */
async function fetchMarketStatus() {
  try {
    const res  = await fetch('/api/market-status');
    const data = await res.json();
    const colors = { open: '#4ade80', closed: '#f87171', 'pre-open': '#fb923c' };
    const color  = colors[data.status] || '#94a3b8';

    const ticker  = document.getElementById('market-status-ticker');
    const liveEl  = document.getElementById('live-market-status');

    if (ticker) { ticker.style.color = color; ticker.textContent = `⬤ ${data.message}`; }
    if (liveEl)  { liveEl.style.color = color; liveEl.textContent = data.message; }
  } catch (_) {}
}
fetchMarketStatus();

/* ===== GENERIC FORM HANDLER ===== */
function bindForm(formId, endpoint, msgId) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const msg = document.getElementById(msgId);
    const orig = btn.innerHTML;

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    const body = Object.fromEntries(new FormData(form).entries());
    try {
      const res  = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (msg) {
        msg.className = 'form-msg ' + (data.success ? 'success' : 'error');
        msg.textContent = data.message;
        msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (data.success) { form.reset(); setTimeout(() => { if (msg) msg.textContent = ''; }, 7000); }
    } catch (_) {
      if (msg) { msg.className = 'form-msg error'; msg.textContent = 'Error. Please WhatsApp us at 8726364329.'; }
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  });
}

bindForm('contactForm', '/api/contact', 'contactMsg');
bindForm('enrollForm',  '/api/enroll',  'enrollMsg');

/* ===== NEWSLETTER ===== */
(function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.querySelector('input[name="email"]').value;
    const msg   = document.getElementById('newsletterMsg');
    try {
      const res  = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const data = await res.json();
      if (msg) { msg.style.color = data.success ? '#4ade80' : '#f87171'; msg.textContent = data.success ? '✓ Subscribed! Thank you.' : data.message; }
      if (data.success) form.reset();
    } catch (_) {
      if (msg) { msg.style.color = '#f87171'; msg.textContent = 'Try again later.'; }
    }
  });
})();

/* ===== ANCHOR SMOOTH SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    }
  });
});

/* ===== LIVE MARKET DATA (Yahoo Finance via server proxy) ===== */
async function fetchMarketData() {
  try {
    const res  = await fetch('/api/market-data');
    const data = await res.json();
    if (data.error) return;

    function fmt(price) {
      return Number(price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function updateSpan(id, item) {
      const el = document.getElementById(id);
      if (!el || !item?.price) return;
      el.textContent = fmt(item.price);
      const span = el.closest('span');
      if (span && item.change != null) {
        const up = parseFloat(item.change) >= 0;
        span.className = up ? 'bull' : 'bear';
        const icon = span.querySelector('i');
        if (icon) icon.className = up ? 'fas fa-caret-up' : 'fas fa-caret-down';
      }
    }

    updateSpan('nifty-val',     data.nifty);
    updateSpan('banknifty-val', data.banknifty);
    updateSpan('sensex-val',    data.sensex);

    // Update duplicate ticker set (seamless loop copy)
    function updateDup(valId, iconId, spanId, item) {
      const el = document.getElementById(valId);
      if (!el || !item?.price) return;
      el.textContent = fmt(item.price);
      if (item.change != null) {
        const up = parseFloat(item.change) >= 0;
        const sp = document.getElementById(spanId);
        const ic = document.getElementById(iconId);
        if (sp) sp.className = up ? 'bull' : 'bear';
        if (ic) ic.className = up ? 'fas fa-caret-up' : 'fas fa-caret-down';
      }
    }
    updateDup('nifty-val2',     'nifty-icon2',  'nifty-span2',  data.nifty);
    updateDup('banknifty-val2', 'bnk-icon2',    'bnk-span2',    data.banknifty);
    updateDup('sensex-val2',    'sensex-icon2', 'sensex-span2', data.sensex);

    const vixEl  = document.getElementById('vix-val');
    const vixEl2 = document.getElementById('vix-val2');
    if (vixEl  && data.vix?.price) vixEl.textContent  = data.vix.price;
    if (vixEl2 && data.vix?.price) vixEl2.textContent = data.vix.price;
  } catch (_) {}
}

fetchMarketData();
setInterval(fetchMarketData, 30000);
