/* ============================================================
   KAAZHIM NUR KAARIM — Portfolio Main JS
   ============================================================ */

(function () {
  'use strict';

  // ── UTILS ────────────────────────────────────────────────
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Accent → CSS var mapping
  const ACCENT_MAP = {
    teal: 'var(--teal)',
    sky: 'var(--sky)',
    sun: 'var(--sun)',
    coral: 'var(--coral)',
    plum: 'var(--plum)',
  };

  // ── CANVAS PARTICLE BACKGROUND ───────────────────────────
  function initCanvas() {
    const canvas = $('#canvas-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H, particles = [];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function createParticles() {
      particles = [];
      const count = Math.floor((W * H) / 14000);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.4 + 0.3,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          alpha: Math.random() * 0.4 + 0.1,
        });
      }
    }

    let lineColor = [92, 240, 228];
    let dotColor = [96, 197, 248];

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const alpha = (1 - dist / 120) * 0.12;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${lineColor[0]},${lineColor[1]},${lineColor[2]},${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw dots
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotColor[0]},${dotColor[1]},${dotColor[2]},${p.alpha})`;
        ctx.fill();
      }
    }

    function update() {
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
      }
    }

    let raf;
    function loop() {
      update();
      draw();
      raf = requestAnimationFrame(loop);
    }

    resize();
    createParticles();
    loop();

    window.addEventListener('resize', () => {
      resize();
      createParticles();
    });
  }

  // ── BOOT SCREEN ──────────────────────────────────────────
  function initBoot() {
    const bootEl = $('#boot');
    const appEl = $('#app');
    const linesEl = $('#boot-lines');
    const barEl = $('#boot-bar');
    const pctEl = $('#boot-pct');
    const enterBtn = $('#boot-enter');

    if (!bootEl) return;

    const lines = [
      { text: 'init kaazhim.dev', ok: 'READY' },
      { text: 'load projects — 20 entries', ok: 'OK' },
      { text: 'verify github repos…', ok: 'LINKED' },
      { text: 'mount experience data', ok: 'OK' },
      { text: 'check certifications', ok: 'OK' },
      { text: 'portfolio ready to enter', ok: '100%' },
    ];

    let current = 0;
    let progress = 0;
    const step = 100 / lines.length;

    function addLine() {
      if (current >= lines.length) {
        barEl.style.width = '100%';
        pctEl.textContent = '100%';
        enterBtn.classList.add('ready');
        return;
      }

      const l = lines[current];
      const p = document.createElement('p');
      p.className = 'boot-line';
      p.style.setProperty('--d', `${current * 100}ms`);
      p.innerHTML = `
        <span class="lnum">0${current + 1}</span>
        <code>${l.text}</code>
        <span class="ok">${l.ok}</span>
      `;
      linesEl.appendChild(p);
      current++;
      progress = Math.min(current * step, 100);
      barEl.style.width = `${progress}%`;
      pctEl.textContent = `${Math.round(progress)}%`;
    }

    // Staggered line reveal
    for (let i = 0; i < lines.length; i++) {
      setTimeout(addLine, 350 + i * 420);
    }

    function enterApp() {
      bootEl.classList.add('exiting');
      setTimeout(() => {
        bootEl.style.display = 'none';
        bootEl.setAttribute('aria-hidden', 'true');
        appEl.classList.add('visible');
        // Init Lucide icons after app is visible
        if (window.lucide) window.lucide.createIcons();
      }, 720);
    }

    enterBtn.addEventListener('click', enterApp);
    // Allow skip after 5s
    setTimeout(() => { enterBtn.classList.add('ready'); }, 5000);
  }

  // ── SCROLL PROGRESS ──────────────────────────────────────
  function initScrollBar() {
    const bar = $('#scroll-bar');
    if (!bar) return;
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
  }

  // ── BACK TO TOP ───────────────────────────────────────────
  function initTopBtn() {
    const btn = $('#top-btn');
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ── NAV ACTIVE STATE ──────────────────────────────────────
  function initNav() {
    const sections = $$('section[id]');
    const toggle = $('#nav-toggle');
    const navLinks = $('#nav-links');

    toggle?.addEventListener('click', () => {
      const open = navLinks.classList.toggle('mobile-open');
      toggle.setAttribute('aria-expanded', open);
    });

    const links = $$('.nav-link');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.remove('active'));
          const active = links.find(l => l.getAttribute('href') === `#${e.target.id}`);
          if (active) active.classList.add('active');
        }
      });
    }, { threshold: 0.4 });
    sections.forEach(s => obs.observe(s));

    // Close mobile nav on link click
    links.forEach(l => l.addEventListener('click', () => navLinks.classList.remove('mobile-open')));
  }

  // ── REVEAL ON SCROLL ──────────────────────────────────────
  function initReveal() {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    $$('.reveal').forEach(el => obs.observe(el));
  }

  // ── EXPERIENCE ────────────────────────────────────────────
  function renderExperience() {
    const listEl = $('#timeline-list');
    const detailEl = $('#exp-detail-area');
    if (!listEl || !detailEl) return;

    function render(idx) {
      listEl.innerHTML = EXPERIENCE.map((e, i) => `
        <button class="timeline-btn ${i === idx ? 'active' : ''}" data-idx="${i}">
          <small>${e.period}</small>
          <strong>${e.company}</strong>
          <span>${e.role}</span>
        </button>
      `).join('');

      const exp = EXPERIENCE[idx];
      detailEl.innerHTML = `
        <div class="exp-detail active">
          <div class="exp-detail-head">
            <div>
              <div class="exp-place">${exp.place}</div>
              <h3>${exp.role}</h3>
              <span>${exp.period}</span>
            </div>
          </div>
          <div class="exp-points">
            ${exp.points.map(p => `<div class="exp-point">${p}</div>`).join('')}
          </div>
        </div>
      `;

      listEl.querySelectorAll('.timeline-btn').forEach(btn => {
        btn.addEventListener('click', () => render(+btn.dataset.idx));
      });
    }

    render(0);
  }

  // ── PROJECTS ─────────────────────────────────────────────
  function renderProjects() {
    const gridEl = $('#projects-grid');
    const filterGroupEl = $('#filter-group');
    const searchEl = $('#proj-search');
    if (!gridEl) return;

    // Build category filter buttons
    const cats = ['All', 'Featured', ...new Set(PROJECTS.map(p => p.category))];
    let activeCat = 'All';
    let searchTerm = '';

    filterGroupEl.innerHTML = cats.map(c => `
      <button class="filter-btn ${c === 'All' ? 'active' : ''}" data-cat="${c}">${c}</button>
    `).join('');

    filterGroupEl.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      activeCat = btn.dataset.cat;
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGrid();
    });

    searchEl?.addEventListener('input', e => {
      searchTerm = e.target.value.trim().toLowerCase();
      renderGrid();
    });

    function renderGrid() {
      let filtered = PROJECTS;
      if (activeCat === 'Featured') filtered = filtered.filter(p => p.featured);
      else if (activeCat !== 'All') filtered = filtered.filter(p => p.category === activeCat);

      if (searchTerm) {
        filtered = filtered.filter(p =>
          [p.title, p.summary, p.category, p.type, p.role, ...p.tags].join(' ')
            .toLowerCase().includes(searchTerm)
        );
      }

      if (!filtered.length) {
        gridEl.innerHTML = `<div class="no-results">No projects found. Try a different search.</div>`;
        return;
      }

      gridEl.innerHTML = filtered.map(p => projectCard(p)).join('');

      gridEl.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', e => {
          if (e.target.closest('a')) return; // allow GitHub links
          openModal(PROJECTS.find(p => p.id === card.dataset.id));
        });
      });

      if (window.lucide) window.lucide.createIcons();
    }

    renderGrid();
  }

  function projectCard(p) {
    const githubBtn = p.github
      ? `<a href="${p.github}" target="_blank" rel="noreferrer" class="card-github-link" title="View on GitHub" aria-label="View ${p.title} on GitHub">
           <i data-lucide="github" width="16" height="16"></i>
         </a>`
      : '';

    const accentVar = ACCENT_MAP[p.accent] || 'var(--teal)';

    return `
      <article class="project-card accent-${p.accent}" data-id="${p.id}" tabindex="0" role="button" aria-label="View details for ${p.title}">
        <div class="card-top">
          <div class="card-badges">
            <span class="card-badge cat">${p.category}</span>
            <span class="card-badge year">${p.year}</span>
            ${p.featured ? `<span class="card-badge" style="background:rgba(255,209,71,.1);color:var(--sun);">Featured</span>` : ''}
          </div>
          ${githubBtn}
        </div>
        <h3 class="card-title" style="--accent:${accentVar}">${p.title}</h3>
        <p class="card-summary">${p.summary}</p>
        <div class="card-tags">
          ${p.tags.slice(0, 5).map(t => `<span class="tag">${t}</span>`).join('')}
          ${p.tags.length > 5 ? `<span class="tag">+${p.tags.length - 5}</span>` : ''}
        </div>
      </article>
    `;
  }

  // ── MODAL ─────────────────────────────────────────────────
  function openModal(p) {
    if (!p) return;
    const overlay = $('#modal-overlay');

    $('#modal-title').textContent = p.title;

    $('#modal-meta').innerHTML = [
      `<span class="card-badge cat">${p.category}</span>`,
      `<span class="card-badge" style="background:rgba(255,255,255,.07);color:rgba(255,255,255,.6)">${p.type}</span>`,
      `<span class="card-badge year">${p.year}</span>`,
      p.featured ? `<span class="card-badge" style="background:rgba(255,209,71,.1);color:var(--sun);">Featured</span>` : '',
    ].join('');

    $('#modal-summary').textContent = p.summary;

    $('#modal-highlights').innerHTML = (p.highlights || []).map(h => `
      <div class="modal-highlight">${h}</div>
    `).join('');

    $('#modal-tags').innerHTML = p.tags.map(t => `<span class="tag">${t}</span>`).join('');

    const actions = [];
    if (p.github) actions.push(`<a href="${p.github}" target="_blank" rel="noreferrer" class="btn btn-outline"><i data-lucide="github" width="15" height="15"></i> GitHub Repo</a>`);
    if (p.demo) actions.push(`<a href="${p.demo}" target="_blank" rel="noreferrer" class="btn btn-primary"><i data-lucide="external-link" width="15" height="15"></i> Live Demo</a>`);

    $('#modal-actions').innerHTML = actions.join('');

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (window.lucide) window.lucide.createIcons();
  }

  function closeModal() {
    $('#modal-overlay')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function initModal() {
    $('#modal-close')?.addEventListener('click', closeModal);
    $('#modal-overlay')?.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }

  // ── SKILLS ───────────────────────────────────────────────
  function renderSkills() {
    const grid = $('#skills-grid');
    if (grid) {
      grid.innerHTML = SKILLS.map(g => `
        <div class="skill-group">
          <div class="skill-group-name">${g.name}</div>
          <div class="skill-items">
            ${g.items.map(i => `<span class="skill-item">${i}</span>`).join('')}
          </div>
        </div>
      `).join('');
    }

    const eduEl = $('#edu-entries');
    if (eduEl) {
      eduEl.innerHTML = EDUCATION.map(e => `
        <div class="edu-entry">
          <div class="edu-school">${e.school}</div>
          <div class="edu-credential">${e.credential}</div>
          <div class="edu-meta">
            <span class="edu-period">${e.period}</span>
            <span class="edu-cgpa">${e.cgpa}</span>
          </div>
        </div>
      `).join('');
    }

    const certEl = $('#cert-entries');
    if (certEl) {
      certEl.innerHTML = CERTIFICATIONS.map(c => `
        <div class="cert-entry">
          <div class="cert-issuer">${c.issuer} · ${c.period}</div>
          <div class="cert-title">${c.title}</div>
          <div class="cert-desc">${c.description}</div>
          <div class="cert-tags">
            ${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
        </div>
      `).join('');
    }

    const achEl = $('#achievements-list');
    if (achEl) {
      achEl.innerHTML = ACHIEVEMENTS.map(a => `
        <div class="achievement-row">${a}</div>
      `).join('');
    }
  }

  // ── CONTACT FORM ─────────────────────────────────────────
  function initContact() {
    const form = $('#contact-form');
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#cf-name').value;
      const email = $('#cf-email').value;
      const subject = $('#cf-subject').value || `Portfolio inquiry from ${name}`;
      const message = $('#cf-message').value;

      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      const subj = encodeURIComponent(subject);

      window.location.href = `mailto:kaazhimnkr@gmail.com?subject=${subj}&body=${body}`;
    });
  }

  // ── KEYBOARD NAV FOR PROJECT CARDS ───────────────────────
  function initKeyboard() {
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.classList.contains('project-card')) {
        const id = e.target.dataset.id;
        openModal(PROJECTS.find(p => p.id === id));
      }
    });
  }

  // ── INIT ─────────────────────────────────────────────────
  function init() {
    initCanvas();
    initBoot();
    initScrollBar();
    initTopBtn();
    initNav();
    initReveal();
    renderExperience();
    renderProjects();
    initModal();
    renderSkills();
    initContact();
    initKeyboard();

    // Initial Lucide icons
    if (window.lucide) window.lucide.createIcons();

    // Re-run reveal after dom mutations
    setTimeout(initReveal, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
