/* =========================================================
   Bikesh Yadav — Cybersecurity Portfolio
   Clean, modular vanilla JS. No dependencies, no API keys.
   ========================================================= */
'use strict';

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.matchMedia('(max-width: 920px)').matches;

/* =========================================================
   1. TERMINAL INTRO — typing animation, skip, localStorage
   ========================================================= */
const Intro = (() => {
  const overlay   = $('#terminalIntro');
  const body      = $('#introBody');
  const fill      = $('#introProgressFill');
  const skipBtn   = $('#skipIntroBtn');
  const enterBtn  = $('#enterPortfolioBtn');
  const STORAGE_KEY = 'by_intro_seen';
  const MESSAGES = [
    { type: 'cmd', text: 'whoami' },
    { type: 'res', text: 'visitor@open-internet' },
    { type: 'cmd', text: './initialize.sh --secure' },
    { type: 'res', text: 'Initializing secure environment...' },
    { type: 'res', text: 'Loading portfolio modules...' },
    { type: 'res', text: 'Establishing encrypted connection...' },
    { type: 'res', text: 'Verifying identity...' },
    { type: 'ok',  text: '[OK] Access granted.' },
    { type: 'ok',  text: 'Welcome to Bikesh Yadav\'s Digital World.' }
  ];

  let typeTimer = null, sequenceDone = false;

  function addLine(type, text) {
    const line = document.createElement('div');
    line.className = 'line';
    if (type === 'cmd') {
      line.innerHTML = '<span class="cmd">root@by:~$ </span>';
      const span = document.createElement('span');
      span.className = 'w';
      line.appendChild(span);
      return { line, span };
    }
    line.className = 'line ' + (type === 'ok' ? 'ok' : '');
    line.textContent = (type === 'ok' ? '' : '  ') + text;
    body.appendChild(line);
    return null;
  }

  function typeText(target, text, speed, done) {
    let i = 0;
    (function tick() {
      target.textContent = text.slice(0, ++i);
      if (i < text.length) typeTimer = setTimeout(tick, speed);
      else done && done();
    })();
  }

  function runSequence(index = 0) {
    if (index >= MESSAGES.length) return finishSequence();
    const msg = MESSAGES[index];
    fill.style.width = Math.round((index / MESSAGES.length) * 100) + '%';
    if (msg.type === 'cmd') {
      const { line, span } = addLine('cmd', msg.text);
      body.appendChild(line);
      typeText(span, msg.text, reduceMotion ? 0 : 38, () => {
        typeTimer = setTimeout(() => runSequence(index + 1), reduceMotion ? 0 : 260);
      });
    } else {
      addLine(msg.type, msg.text);
      body.scrollTop = body.scrollHeight;
      typeTimer = setTimeout(() => runSequence(index + 1), reduceMotion ? 0 : 420);
    }
  }

  function finishSequence() {
    sequenceDone = true;
    fill.style.width = '100%';
    skipBtn.classList.add('hidden');
    enterBtn.classList.remove('hidden');
    enterBtn.focus();
  }

  function close() {
    try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch (e) {}
    overlay.classList.add('closing');
    document.body.style.overflow = '';
    setTimeout(() => overlay.remove(), 750);
  }

  function skip() {
    clearTimeout(typeTimer);
    body.innerHTML = '';
    MESSAGES.forEach(m => {
      if (m.type === 'cmd') addLine('cmd', m.text);
      else addLine(m.type, m.text);
    });
    finishSequence();
  }

  function init() {
    let seen = false;
    try { seen = !!localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (seen || reduceMotion) { overlay.remove(); return; }
    document.body.style.overflow = 'hidden';
    skipBtn.addEventListener('click', skip);
    enterBtn.addEventListener('click', close);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') sequenceDone ? close() : skip();
      if (e.key === 'Enter' && sequenceDone) close();
    });
    Matrix.start($('#introMatrix'), { opacity: 1, density: 0.9 });
    runSequence();
  }

  return { init };
})();

/* =========================================================
   2. MATRIX RAIN — shared canvas engine
   ========================================================= */
const Matrix = (() => {
  const CHARS = 'アイウエオカキクケコサシスセソ0123456789ABCDEF<>/{}[]$#@=+*';
  let instances = [];

  function start(canvas, opts = {}) {
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    const state = { canvas, ctx, cols: 0, drops: [], fontSize: 14, opts, running: true, last: 0 };
    instances.push(state);

    function resize() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      state.cols = Math.floor(canvas.width / state.fontSize);
      state.drops = Array.from({ length: state.cols }, () => Math.random() * -50);
    }
    resize();
    window.addEventListener('resize', resize);

    // Low FPS on mobile to protect performance
    const fps = isMobile() ? 12 : 24;
    const interval = 1000 / fps;

    function frame(t) {
      if (!state.running) return;
      requestAnimationFrame(frame);
      if (t - state.last < interval) return;
      state.last = t;
      ctx.fillStyle = 'rgba(2,6,4,0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = opts.cyan ? '#00D9FF' : '#00FF88';
      ctx.font = state.fontSize + 'px monospace';
      for (let i = 0; i < state.cols; i++) {
        const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
        ctx.fillText(ch, i * state.fontSize, state.drops[i] * state.fontSize);
        if (state.drops[i] * state.fontSize > canvas.height && Math.random() > 0.975) state.drops[i] = 0;
        state.drops[i]++;
      }
    }
    requestAnimationFrame(frame);

    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      state.running = !document.hidden;
      if (state.running) requestAnimationFrame(frame);
    });
  }

  return { start };
})();

/* =========================================================
   3. NAVIGATION — hamburger, active section, clock, theme
   ========================================================= */
const Nav = (() => {
  function init() {
    const hamburger = $('#hamburger');
    const menu = $('#navMenu');
    const links = $$('.nav-link');

    hamburger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    links.forEach(l => l.addEventListener('click', () => {
      menu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }));

    // Active section highlighting
    const sections = links.map(l => $(l.getAttribute('href'))).filter(Boolean);
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));

    // Live clock
    const clock = $('#navClock');
    function tick() {
      const d = new Date();
      clock.textContent = d.toLocaleTimeString('en-GB', { hour12: false }) + ' NPT';
    }
    tick();
    setInterval(tick, 1000);

    // Theme toggle with persistence
    const toggle = $('#themeToggle');
    const root = document.documentElement;
    let theme = 'dark';
    try { theme = localStorage.getItem('by_theme') || 'dark'; } catch (e) {}
    apply(theme);
    toggle.addEventListener('click', () => {
      theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(theme);
      try { localStorage.setItem('by_theme', theme); } catch (e) {}
    });
    function apply(t) { root.dataset.theme = t; }

    // Sticky nav shadow on scroll
    const nav = $('#mainNav');
    window.addEventListener('scroll', () => {
      nav.style.boxShadow = window.scrollY > 10 ? '0 10px 30px rgba(0,0,0,.35)' : 'none';
    }, { passive: true });

    // Back to top
    const backTop = $('#backTop');
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    window.addEventListener('scroll', () => {
      backTop.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
  }
  return { init };
})();

/* =========================================================
   4. HERO — typed role + looping terminal
   ========================================================= */
const Hero = (() => {
  const ROLES = [
    'Aspiring Software Engineer ',
    'Web Developer',
    'Technology Explorer',
    'Ethical Hacking Learner',
    'Cybersecurity Enthusiast',
    'AI Enthusiast'
  ];
  const TERM_LINES = [
    '<span class="p">bikesh@nepal</span>:~$ <span class="w">./status.sh</span>',
    '<span class="w">→ Location:</span> Nepal',
    '<span class="w">→ Focus:</span> Web Dev · Cybersecurity · AI',
    '<span class="w">→ Stack:</span> HTML/CSS/JS · Firebase · Flutter',
    '<span class="w">→ Education:</span> Class 12 Science',
    '<span class="w">→ Mission:</span> secure digital solutions',
    '<span class="p">bikesh@nepal</span>:~$ <span class="w">sudo ./innovate</span>',
    '<span class="w">[OK]</span> curiosity levels: MAXIMUM'
  ];

  function init() {
    // Typed rotating role
    const el = $('#typedRole');
    if (reduceMotion) { el.textContent = ROLES[0]; }
    else {
      let ri = 0, ci = 0, deleting = false;
      (function type() {
        const word = ROLES[ri];
        el.textContent = word.slice(0, ci);
        if (!deleting && ci < word.length) { ci++; setTimeout(type, 55); }
        else if (!deleting) { deleting = true; setTimeout(type, 1800); }
        else if (ci > 0) { ci--; setTimeout(type, 26); }
        else { deleting = false; ri = (ri + 1) % ROLES.length; setTimeout(type, 350); }
      })();
    }

    // Looping terminal output
    const term = $('#heroTerminal');
    let idx = 0;
    function pushLine() {
      const div = document.createElement('div');
      div.innerHTML = TERM_LINES[idx % TERM_LINES.length];
      term.appendChild(div);
      while (term.children.length > 7) term.removeChild(term.firstChild);
      idx++;
    }
    for (let i = 0; i < 5; i++) pushLine();
    setInterval(pushLine, reduceMotion ? 6000 : 2600);
  }
  return { init };
})();

/* =========================================================
   5. ABOUT — cybersecurity identity scan (photo + progress)
   ========================================================= */
const AboutScan = (() => {
  function init() {
    const frame = $('#scanFrame');
    const fill = $('#scanFill');
    const pct = $('#scanPercent');
    const status = $('#scanStatus');
    if (!frame) return;

    let scanned = false;
    function runScan() {
      if (scanned) return;
      scanned = true;
      if (reduceMotion) return completeInstantly();
      frame.classList.add('scanning');
      status.textContent = 'SCANNING IDENTITY...';
      const DURATION = 2800, start = performance.now();
      (function step(now) {
        const p = Math.min(100, Math.round(((now - start) / DURATION) * 100));
        fill.style.width = p + '%';
        pct.textContent = p + '%';
        if (p < 100) requestAnimationFrame(step);
        else finish();
      })(start);
    }

    function finish() {
      status.textContent = '[OK] SCAN COMPLETE — IDENTITY VERIFIED';
      pct.textContent = '100%';
      frame.classList.remove('scanning');
      frame.classList.add('scan-complete');
      Toast.show('Identity verified. Welcome!');
    }

    function completeInstantly() {
      fill.style.width = '100%';
      pct.textContent = '100%';
      status.textContent = '[OK] SCAN COMPLETE — IDENTITY VERIFIED';
      frame.classList.add('scan-complete');
    }

    // Trigger when About scrolls into view
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { runScan(); io.disconnect(); }
      });
    }, { threshold: 0.35 });
    io.observe(frame);

    // Tap to rescan for fun
    frame.addEventListener('click', () => {
      if (frame.classList.contains('scan-complete')) {
        scanned = false;
        frame.classList.remove('scan-complete');
        fill.style.width = '0%';
        pct.textContent = '0%';
        runScan();
      }
    });
  }
  return { init };
})();

/* =========================================================
   6. CONTENT RENDERERS — skills, projects, certs, experience, goals
   ========================================================= */
const Content = (() => {
  let SKILLS = [
  {
    icon: '<i class="fa-solid fa-code"></i>',
    name: 'Web Development',
    skills: ['HTML', 'CSS', 'JavaScript', 'Responsive Web Design']
  },
  {
    icon: '<i class="fa-solid fa-database"></i>',
    name: 'Backend & Database',
    skills: ['Firebase', 'Firebase Authentication', 'Realtime Database', 'Firebase Storage']
  },
  {
    icon: '<i class="fa-solid fa-code"></i>',
    name: 'Programming & Tools',
    skills: ['Git', 'GitHub', 'Visual Studio Code']
  },
  {
    icon: '<i class="fa-solid fa-shield-halved"></i>',
    name: 'Cybersecurity Learning',
    skills: ['Cybersecurity Fundamentals', 'Network Security Fundamentals', 'Ethical Hacking Fundamentals', 'Online Security Awareness']
  },
  {
    icon: '<i class="fa-solid fa-microchip"></i>',
    name: 'AI & Emerging Technologies',
    skills: ['Artificial Intelligence', 'AI Promting', 'AI Tools', 'Digital Innovation']
  },
{
    icon: '<i class="fa-solid fa-video"></i>',
    name: 'Video Editing',
    skills: ['Video Editing', 'Video Production', 'Video Transitions', 'Motion Graphics', 'Audio Editing']
},
{
    icon: '<i class="fa-solid fa-image"></i>',
    name: 'Photo Editing & Design',
    skills: ['Photo Editing', 'Image Retouching', 'Graphic Design', 'Thumbnail Design', 'Photo Manipulation']
},
{
    icon: '<i class="fa-solid fa-laptop-file"></i>',
    name: 'Computer Knowledge',
    skills: [
        'Microsoft Word',
        'Microsoft PowerPoint',
        'Microsoft Excel',
        'Software Installation',
        'Windows Installation',
        'Application Installation',
        'Computer Troubleshooting',
        'Internet & Email'
    ]
}




];
  let PROJECTS = [
    { name: 'Plus 2 Guru', cat: 'edtech', catLabel: 'EDUCATIONAL TECHNOLOGY',
      img: 'project-plus2guru1.png',
      liveUrl: 'https://www.bikeshyadav11.com.np',
      desc: 'An educational web platform designed to help students access educational resources and information.',
      tech: ['HTML', 'CSS', 'JavaScript', 'Firebase'] },
   
    { name: 'School Management System', cat: 'edtech', catLabel: 'EDUCATION MANAGEMENT',
      img: 'schoolsystem.png.png',
      desc: 'A digital school result portal with role-based administration, class-wise marks management, and PDF result reports.',
      tech: ['HTML', 'CSS', 'JavaScript', 'Firebase Realtime Database'] },

    { name: 'Basbariya Yuwa Club Website', cat: 'community', catLabel: 'COMMUNITY TECHNOLOGY',
      img: 'basbariyaclub.png',
       liveUrl: 'https://www.bikeshyadav1.com.np',
      desc: 'An official website concept for a local youth organization featuring events, registrations, and community information.',
      tech: ['HTML', 'CSS', 'JavaScript', 'Firebase'] }
  ];

  let CERTS = [

     {
        img: 'mindluster.jpg.png',
        title: 'Design and Development of an Electronic Certificate Issuing Website',
        sub:  'MindLuster · Course Completion · December 25, 2026'
    },
    
    {
        img: 'cyber.jpeg.jpeg',
        title: 'CYBERSECURITY FUNDAMENTALS',
        sub: 'Hands-on Security Lab · 2026'
    },
    {
        img: 'aicertificate.jpg.jpeg',
        title: 'AI Prompt Engineering',
        sub: 'AI Prompt Engineering Basics Course · 2026'
    },
    {
        img: 'sharemarket.jpeg.jpeg',
        title: 'Share Market',
        sub: 'Physical Training · 2026'
    },
    {
        img: 'nifdcertificate.jpg.jpeg',
        title: 'Digital Media & Artificial Intelligence (AI) Basic Training',
        sub: 'National Foundation for Development of Indigenous Nationalities (NFDIN) · December 4–9, 2026'
    },
       

    
];
   

let EXPERIENCE = [
    {
        num: '#01',
        title: 'Independent Web Development',
        desc: 'Building educational websites, management portals, and digital platforms.'
    },
    {
        num: '#02',
        title: 'Technology & Innovation',
        desc: 'Exploring artificial intelligence, digital solutions, and emerging technologies.'
    },
    {
        num: '#03',
        title: 'Youth Innovation',
        desc: 'Interest in Innovation, AI & Technology through youth engagement initiatives.'
    },
    {
        num: '#04',
        title: 'TEDx Bhrikutimandap Volunteer',
        desc: 'Volunteered at TEDx Bhrikutimandap, contributing to event management, guest coordination, attendee assistance, and on-site event operations while developing teamwork, communication, and organizational skills.'
    },
    {
        num: '#05',
        title: 'Examination & Technical Support Assistant',
        desc: 'Nirmal Academy English Boarding School — Since 2024–2025. Prepared and typed examination question papers, managed printing and document formatting, assisted with examination seating plans, and provided computer-based technical and administrative support.'
    }
];
  let GOALS = [
     { title: '> software_engineering', desc: 'Become a skilled software developer and create impactful digital products.' },
    { title: '> cybersecurity', desc: 'Develop expertise in ethical hacking, penetration testing, and digital security.' },
    { title: '> artificial_intelligence', desc: 'Explore AI technologies and build intelligent applications.' },
    { title: '> global_education', desc: 'Aim for world-class higher education opportunities, including MIT.' },
    { title: '> social_impact', desc: "Use technology to solve real-world problems and contribute to Nepal's digital development." }
  ];

  function renderSkills() {
    $('#skillsGrid').innerHTML = SKILLS.map(s => `
      <div class="skill-card glass reveal ${s.name === 'Computer Knowledge' ? 'computer-knowledge' : ''}">
        <div class="skill-head">
          <div class="skill-icon">${s.icon}</div>
          <h3>${s.name}</h3>
        </div>
        <div class="skill-chips">${s.skills.map(x => `<span class="chip">${x}</span>`).join('')}</div>
      </div>`).join('');
  }

  function renderProjects() {
    const grid = $('#projectsGrid');
    grid.innerHTML = PROJECTS.map(p => `
      <article class="project-card glass reveal" data-cat="${p.cat}">
        <div class="project-shot" aria-hidden="true">
          <img src="${p.img}" alt="${p.name} project screenshot" loading="lazy">
          <span class="shot-scan"></span>
        </div>
        <span class="project-category">${p.catLabel}</span>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="project-tech">${p.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}</div>
        <div class="project-actions">
          ${p.liveUrl
            ? `<a class="btn btn-primary btn-sm" href="${p.liveUrl}" target="_blank" rel="noopener noreferrer">Live Visit ↗</a>`
            : `<button class="btn btn-primary btn-sm" data-soon="Live Visit of ${p.name}">Live Visit ↗</button>`}
          <button class="btn btn-outline btn-sm" data-soon="GitHub repository of ${p.name}">Repository</button>
        </div>
      </article>`).join('');

    const cats = [['all', 'ALL'], ['edtech', 'EDUCATION'], ['civic', 'CIVIC TECH'], ['community', 'COMMUNITY']];
    $('#projectFilters').innerHTML = cats.map(([v, l], i) =>
      `<button class="filter-btn${i === 0 ? ' active' : ''}" data-filter="${v}">${l}</button>`).join('');

    $('#projectFilters').addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      $$('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      $$('.project-card').forEach(c => c.classList.toggle('filter-hide', f !== 'all' && c.dataset.cat !== f));
    });
  }

  function renderCerts() {
    $('#certGrid').innerHTML = CERTS.map(c => `
      <figure class="cert-item glass reveal" data-full="${c.img}" data-title="${c.title} — ${c.sub}" tabindex="0" role="button" aria-label="View ${c.title} full size">
        <img src="${c.img}" alt="${c.title} certificate" loading="lazy">
        <figcaption><span>${c.title}</span><span class="zoom-hint">⤢ FULL SIZE</span></figcaption>
      </figure>`).join('');
  }

  function renderExperience() {
    $('#expGrid').innerHTML = EXPERIENCE.map(e => `
      <div class="exp-card glass reveal">
        <span class="exp-num mono">${e.num}</span>
        <h3>${e.title}</h3>
        <p>${e.desc}</p>
      </div>`).join('');
  }

  function renderGoals() {
    $('#goalsRoadmap').innerHTML = GOALS.map(g => `
      <div class="goal-item reveal">
        <span class="goal-node"></span>
        <div class="goal-card glass">
          <h3>${g.title}</h3>
          <p>${g.desc}</p>
        </div>
      </div>`).join('');
  }

  async function init() {
    try {
      if (window.supabase && window.PORTFOLIO_SUPABASE) {
        const client = window.supabase.createClient(window.PORTFOLIO_SUPABASE.url, window.PORTFOLIO_SUPABASE.key);
        const { data } = await client.from('site_content').select('*').order('sort_order');
        if (data && data.length) {
          const grouped = Object.groupBy ? Object.groupBy(data, x => x.section) : data.reduce((a,x)=>((a[x.section]??=[]).push(x),a),{});
          const read = (section, fallback) => (grouped[section] || []).map(row => ({...row.content, title: row.title}));
          if (grouped.skills) SKILLS = read('skills', SKILLS);
          if (grouped.projects) PROJECTS = read('projects', PROJECTS);
          if (grouped.certifications) CERTS = read('certifications', CERTS);
          if (grouped.experience) EXPERIENCE = read('experience', EXPERIENCE);
          if (grouped.goals) GOALS = read('goals', GOALS);
          const about = grouped.about && grouped.about[0]?.content;
          if (about) {
            const desc = document.querySelector('.about-text'); if (desc && about.description) desc.textContent = about.description;
            const quote = document.querySelector('.about-quote'); if (quote && about.quote) quote.textContent = about.quote;
            const photo = $('#aboutPhoto'); if (photo && about.image) photo.src = about.image;
          }
          const home = grouped.home && grouped.home[0]?.content;
          if (home) {
            const name = document.querySelector('.hero-name'); if (name && home.name) { name.textContent = home.name; name.dataset.text = home.name; }
            const desc = document.querySelector('.hero-desc'); if (desc && home.description) desc.textContent = home.description;
          }
          if (grouped.education) {
            const timeline = document.querySelector('#education .timeline');
            if (timeline) timeline.innerHTML = read('education', []).map(e => `<div class="timeline-item reveal"><div class="timeline-marker"></div><div class="timeline-card glass"><span class="timeline-year mono">${e.year||''}</span><span class="timeline-year mono">${e.status||''}</span><h3>${e.title||''}</h3><p class="timeline-inst">${e.institution||''}</p><p class="timeline-result">${e.result||''}</p></div></div>`).join('');
          }
        }
      }
    } catch (err) { console.warn('Portfolio CMS content unavailable; showing built-in content.', err); }
    renderSkills(); renderProjects(); renderCerts(); renderExperience(); renderGoals();
  }
  return { init };
})();

/* =========================================================
   7. LIGHTBOX — tap certificate / image to view full size
   ========================================================= */
const Lightbox = (() => {
  const box = () => $('#lightbox');
  let lastFocus = null;

  function open(src, caption) {
    const lb = box();
    if (!lb) return;
    lastFocus = document.activeElement;
    $('#lbImg').src = src;
    $('#lbImg').alt = caption || '';
    $('#lbCaption').textContent = caption || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }

  function close() {
    const lb = box();
    if (!lb || !lb.classList.contains('open')) return;
    lb.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function init() {
    const lb = box();
    if (!lb) return;
    $('#lbClose').addEventListener('click', close);
    lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lbImg') close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

    // Delegate: any element with data-full opens the lightbox
    document.addEventListener('click', e => {
      const item = e.target.closest('[data-full]');
      if (item) open(item.dataset.full, item.dataset.title);
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const item = e.target.closest && e.target.closest('[data-full]');
      if (item) open(item.dataset.full, item.dataset.title);
    });
  }
  return { init };
})();

/* =========================================================
   8. SCROLL REVEAL
   ========================================================= */
const Reveal = (() => {
  function init() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(el => io.observe(el));
  }
  return { init };
})();

/* =========================================================
   9. CONTACT FORM — validation, honeypot, success notice
   ========================================================= */
const Contact = (() => {
  function init() {
    const form = $('#contactForm');
    const status = $('#formStatus');
    const submit = $('#contactSubmit');

    function setError(field, msg) {
      const wrap = field.closest('.form-field');
      wrap.classList.toggle('invalid', !!msg);
      wrap.querySelector('.form-error').textContent = msg || '';
    }

    function validate(field) {
      const v = field.value.trim();
      if (field.validity.valueMissing) return 'This field is required.';
      if (field.type === 'email' && field.validity.typeMismatch) return 'Please enter a valid email address.';
      if (field.minLength > 0 && v.length > 0 && v.length < field.minLength) return `Minimum ${field.minLength} characters required.`;
      return '';
    }

    $$('input, textarea', form).forEach(f => {
      if (f.classList.contains('hp-field')) return;
      f.addEventListener('blur', () => setError(f, validate(f)));
      f.addEventListener('input', () => setError(f, ''));
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      // Honeypot: silently "succeed" for bots
      if (form.company.value) { form.reset(); return; }

      let ok = true;
      $$('input, textarea', form).forEach(f => {
        if (f.classList.contains('hp-field')) return;
        const msg = validate(f);
        setError(f, msg);
        if (msg) ok = false;
      });
      if (!ok) { status.textContent = '[!] Please fix the highlighted fields.'; status.style.color = '#ff5f56'; return; }

      submit.disabled = true;
      submit.textContent = 'Transmitting...';
      status.style.color = 'var(--green)';
      status.textContent = '> encrypting payload...';

      (async () => {
        try {
          if (!window.supabase || !window.PORTFOLIO_SUPABASE) throw new Error('Contact service is unavailable.');
          const client = window.supabase.createClient(window.PORTFOLIO_SUPABASE.url, window.PORTFOLIO_SUPABASE.key);
          const { error } = await client.from('contact_messages').insert({name:$('#cName').value.trim(),email:$('#cEmail').value.trim(),subject:$('#cSubject').value.trim(),message:$('#cMessage').value.trim()});
          if (error) throw error;
          form.reset(); status.textContent = '[OK] Message delivered. Thank you — I will get back to you soon.'; Toast.show('Message sent successfully.');
        } catch (err) { status.textContent = '[!] Message could not be sent. Please try again later.'; status.style.color = '#ff5f56'; console.error(err); }
        finally { submit.disabled = false; submit.textContent = 'Send Message'; }
      })();
    });
  }
  return { init };
})();

/* =========================================================
   10. MODAL & TOAST — honest placeholders for external links
   ========================================================= */
const Modal = (() => {
  const overlay = $('#modalOverlay');
  const title = $('#modalTitle');
  const text = $('#modalText');

  function open(t) {
    title.textContent = '> notice';
    text.textContent = `${t} is being prepared and will be published soon. Thanks for your interest!`;
    overlay.classList.add('open');
    $('#modalClose').focus();
  }
  function close() { overlay.classList.remove('open'); }

  function init() {
    $('#modalClose').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-soon]');
      if (btn) open(btn.dataset.soon);
    });
  }
  return { init };
})();

const Toast = (() => {
  let timer;
  function show(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove('show'), 3200);
  }
  return { show };
})();

/* =========================================================
   11. CUSTOM CURSOR — desktop only
   ========================================================= */
const Cursor = (() => {
  function init() {
    if (isMobile() || reduceMotion || !window.matchMedia('(hover:hover)').matches) return;
    const dot = $('#cursorDot'), ring = $('#cursorRing');
    let rx = -100, ry = -100, tx = -100, ty = -100;
    document.addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px,${ty}px) translate(-50%,-50%)`;
    });
    (function loop() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', e => {
      document.body.classList.toggle('cursor-hover', !!e.target.closest('a,button,input,textarea,.chip'));
    });
  }
  return { init };
})();

/* =========================================================
   BOOT
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  Intro.init();
  Matrix.start($('#bgMatrix'), { opacity: 0.14 });
  Nav.init();
  Content.init();
  Hero.init();
  AboutScan.init();
  Lightbox.init();
  Reveal.init();
  Contact.init();
  Modal.init();
  Cursor.init();
});




  /* ================================
           WEBSITE RIGHT-CLICK PROTECTION
           ================================ */

        // Disable the browser's webpage right-click context menu.
        document.addEventListener('contextmenu', function (event) {
            event.preventDefault();
            return false;
        });

        // Disable common browser/dev-tool shortcuts on the webpage.
        document.addEventListener('keydown', function (event) {
            const key = event.key.toLowerCase();

            // F12
            if (event.key === 'F12') {
                event.preventDefault();
                return false;
            }

            // Ctrl + Shift + I / J / C
            if (event.ctrlKey && event.shiftKey && ['i', 'j', 'c'].includes(key)) {
                event.preventDefault();
                return false;
            }

            // Ctrl + U (View Source)
            if (event.ctrlKey && key === 'u') {
                event.preventDefault();
                return false;
            }

            // Ctrl + S (Save Page)
            if (event.ctrlKey && key === 's') {
                event.preventDefault();
                return false;
            }

            // Ctrl + P (Print)
            if (event.ctrlKey && key === 'p') {
                event.preventDefault();
                return false;
            }
        });

        // Disable text selection and dragging where possible.
        document.addEventListener('dragstart', function (event) {
            event.preventDefault();
        });

        // Disable selecting page text with the mouse.
        document.addEventListener('selectstart', function (event) {
            event.preventDefault();
        });









        // Disable right click
document.addEventListener("contextmenu", function(e) {
    e.preventDefault();
});

// Disable text selection
document.addEventListener("selectstart", function(e) {
    e.preventDefault();
});

// Disable image dragging
document.addEventListener("dragstart", function(e) {
    e.preventDefault();
});

// Disable common inspect and save shortcuts
document.addEventListener("keydown", function(e) {

    if (
        e.key === "PrintScreen" ||
        (e.ctrlKey && e.key.toLowerCase() === "s") ||
        (e.ctrlKey && e.key.toLowerCase() === "u") ||
        (e.ctrlKey && e.shiftKey && ["i", "j", "c"].includes(e.key.toLowerCase())) ||
        (e.key === "F12")
    ) {
        e.preventDefault();
    }

});



