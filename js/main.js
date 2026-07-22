(() => {
  'use strict';

  /* ---------------- Sticky nav + scrollspy ---------------- */
  const nav = document.getElementById('siteNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 40);

    let current = null;
    const y = window.scrollY + window.innerHeight * 0.35;
    sections.forEach(sec => {
      if (sec.offsetTop <= y) current = sec;
    });
    navLinks.forEach(a => {
      const match = current && a.getAttribute('href') === `#${current.id}`;
      a.classList.toggle('active', !!match);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- Mobile menu ---------------- */
  const navToggle = document.getElementById('navToggle');
  const mobilePanel = document.getElementById('mobilePanel');
  navToggle.addEventListener('click', () => {
    const open = mobilePanel.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  mobilePanel.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobilePanel.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------- Reveal on scroll (also drives bars/donut/counters) ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const barFills = document.querySelectorAll('.bar-fill');
  const stackSegs = document.querySelectorAll('.stack-seg');
  const vbars = document.querySelectorAll('.vbar');
  const counters = document.querySelectorAll('[data-count]');

  function animateBarsIn(root) {
    root.querySelectorAll('.bar-fill').forEach(el => {
      const w = el.getAttribute('data-w');
      if (w) el.style.width = w + '%';
    });
    root.querySelectorAll('.stack-seg').forEach(el => {
      const h = el.getAttribute('data-h');
      if (h) el.style.height = h + '%';
    });
    root.querySelectorAll('.vbar').forEach(el => {
      const h = el.getAttribute('data-h');
      if (h) el.style.height = h + '%';
    });
  }

  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.getAttribute('data-count'));
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const dur = 1200;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(target * eased);
      el.textContent = prefix + val + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + target + suffix;
    }
    requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      animateBarsIn(entry.target);
      entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
      if (entry.target.hasAttribute('data-count')) animateCounter(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });

  revealEls.forEach(el => io.observe(el));
  // also observe chart cards directly in case they're not wrapped in .reveal
  document.querySelectorAll('.chart-card, .stat-row, .hero-stats').forEach(el => io.observe(el));

  /* ---------------- Tabs ---------------- */
  document.querySelectorAll('.tab-list').forEach(list => {
    const group = list.closest('.tabs');
    const btns = Array.from(list.querySelectorAll('.tab-btn'));
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const key = btn.getAttribute('data-tab');
        group.querySelectorAll('.tab-panel').forEach(p => {
          const active = p.getAttribute('data-panel') === key;
          p.classList.toggle('active', active);
          if (active) {
            animateBarsIn(p);
            fixOpenAccordions(p);
          }
        });
      });
    });
  });

  /* ---------------- Accordion ---------------- */
  function fixOpenAccordions(root) {
    root.querySelectorAll('.acc-item.open .acc-panel').forEach(panel => {
      panel.style.maxHeight = panel.scrollHeight + 'px';
    });
  }

  document.querySelectorAll('.acc-item').forEach(item => {
    const trigger = item.querySelector('.acc-trigger');
    const panel = item.querySelector('.acc-panel');
    function setState(open) {
      item.classList.toggle('open', open);
      panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
    }
    setState(item.classList.contains('open'));
    trigger.addEventListener('click', () => setState(!item.classList.contains('open')));
    window.addEventListener('resize', () => {
      if (item.classList.contains('open')) panel.style.maxHeight = panel.scrollHeight + 'px';
    });
  });

  /* ---------------- Opportunity filter chips ---------------- */
  const chips = document.querySelectorAll('.filter-chip');
  const cards = document.querySelectorAll('.opp-card');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.getAttribute('data-filter');
      cards.forEach(card => {
        const show = f === 'all' || card.getAttribute('data-cat') === f;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------------- Modal ---------------- */
  const overlay = document.getElementById('modalOverlay');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCat = document.getElementById('modalCat');
  const modalIconUse = document.getElementById('modalIcon').querySelector('use');
  const modalClose = document.getElementById('modalClose');
  let lastFocused = null;

  function openModalFromCard(card) {
    const deep = card.getAttribute('data-deep');
    if (deep) {
      document.querySelector(deep)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    modalTitle.textContent = card.getAttribute('data-title') || '';
    modalBody.textContent = card.getAttribute('data-modal') || '';
    modalCat.innerHTML = card.getAttribute('data-cat-label') || '';
    modalIconUse.setAttribute('href', '#' + (card.getAttribute('data-icon') || 'i-bolt'));
    const accent = getComputedStyle(card).getPropertyValue('--c') || '#3d8bff';
    const iconBox = document.getElementById('modalIcon');
    iconBox.style.background = `color-mix(in srgb, ${accent} 18%, transparent)`;
    iconBox.querySelector('svg').style.color = accent.trim();

    lastFocused = document.activeElement;
    overlay.classList.add('open');
    modalClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  cards.forEach(card => card.addEventListener('click', () => openModalFromCard(card)));
  modalClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal(); });

  /* ---------------- Carousel ---------------- */
  const track = document.getElementById('factsTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  function scrollByCards(dir) {
    const card = track.querySelector('.carousel-card');
    const gap = 18;
    const dist = card ? (card.getBoundingClientRect().width + gap) * 2 : 300;
    track.scrollBy({ left: dir * dist, behavior: 'smooth' });
  }
  prevBtn.addEventListener('click', () => scrollByCards(-1));
  nextBtn.addEventListener('click', () => scrollByCards(1));

  /* ---------------- Chart hover tooltip ---------------- */
  const tooltip = document.createElement('div');
  tooltip.className = 'chart-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  document.body.appendChild(tooltip);

  function showTooltip(html, x, y) {
    tooltip.innerHTML = html;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
    tooltip.classList.add('visible');
  }
  function hideTooltip() {
    tooltip.classList.remove('visible');
  }

  function textFromBarTrack(track) {
    const fill = track.querySelector('.bar-fill');
    if (!fill) return null;
    const row = track.closest('.bar-row');
    const label = row?.querySelector('.rlabel')?.textContent.trim() || '';
    const value = fill.querySelector('span')?.textContent.trim() || '';
    const pair = track.closest('.bar-pair');
    let year = '';
    if (pair) {
      const tracks = Array.from(pair.querySelectorAll('.bar-track'));
      const idx = tracks.indexOf(track);
      const legend = pair.closest('.chart-card')?.querySelectorAll('.mini-legend .sw');
      if (legend && legend[idx]) year = legend[idx].textContent.trim() + ' · ';
    }
    return `<span class="tt-label">${label}</span>${year}${value}`;
  }

  function textFromStackSeg(seg) {
    const label = seg.getAttribute('data-label') || '';
    const value = seg.querySelector('span')?.textContent.trim() || '';
    const col = seg.closest('.stack-col-wrap')?.querySelector('.stack-col-label')?.textContent.trim() || '';
    return `<span class="tt-label">${col}</span>${label}: ${value}`;
  }

  function textFromVbar(vbar) {
    const col = vbar.closest('.vbar-col');
    const val = col?.querySelector('.vbar-val')?.textContent.trim() || '';
    const yr = col?.querySelector('.vbar-yr')?.textContent.trim() || '';
    return `<span class="tt-label">${yr}</span>${val}`;
  }

  function textFromLcPoint(pt) {
    return pt.getAttribute('data-val') || '';
  }

  document.addEventListener('mousemove', (e) => {
    const barTrack = e.target.closest('.bar-track');
    const stackSeg = e.target.closest('.stack-seg');
    const vbar = e.target.closest('.vbar');
    const lcPoint = e.target.closest('.lc-point');
    const donut = e.target.closest('.donut');

    let html = null;
    if (barTrack) html = textFromBarTrack(barTrack);
    else if (stackSeg) html = textFromStackSeg(stackSeg);
    else if (vbar) html = textFromVbar(vbar);
    else if (lcPoint) html = textFromLcPoint(lcPoint);
    else if (donut) html = '<span class="tt-label">Industrial power mix</span>hover legend for breakdown';

    if (html) {
      showTooltip(html, e.clientX, e.clientY - 14);
    } else {
      hideTooltip();
    }
  }, { passive: true });

  // Hide only when the pointer actually leaves the document (not on every
  // element-to-element boundary crossing, which would flicker the tooltip).
  window.addEventListener('mouseout', (e) => { if (!e.relatedTarget) hideTooltip(); });
  document.addEventListener('scroll', hideTooltip, { passive: true, capture: true });

})();
