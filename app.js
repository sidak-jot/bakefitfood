(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const year = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = year; });

  // Set every order action to a ready-to-send WhatsApp message.
  const phone = '917888492474';
  document.querySelectorAll('[data-order]').forEach((link) => {
    const product = link.getAttribute('data-order') || 'BakeFit cookies';
    const message = `Hi BakeFit Food, I would like to order ${product}. Please share availability.`;
    link.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });

  // Compact mobile navigation.
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('is-open', open);
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    }));
  }

  const scenes = [
    { bg: '#f2f2e8', glow: 'rgba(189, 211, 156, .72)', ink: '#274a25' },
    { bg: '#f4ead4', glow: 'rgba(231, 195, 103, .66)', ink: '#966f1d' },
    { bg: '#f0e1d4', glow: 'rgba(196, 135, 94, .5)', ink: '#87503a' },
    { bg: '#f4e3da', glow: 'rgba(214, 135, 105, .54)', ink: '#a4533a' }
  ];
  const story = document.querySelector('.experience');
  const stage = document.querySelector('.story-stage');
  const copies = [...document.querySelectorAll('[data-scene-copy]')];
  const visuals = [...document.querySelectorAll('[data-scene-visual]')];
  const activeNumber = document.querySelector('#active-number');
  const sideNumber = document.querySelector('#side-number');
  const progressBar = document.querySelector('#story-progress');
  let activeScene = -1;
  let storyRAF = 0;

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function activateScene(index) {
    if (index === activeScene) return;
    activeScene = index;
    copies.forEach((node, i) => {
      const selected = i === index;
      node.classList.toggle('is-active', selected);
      if (selected) node.removeAttribute('aria-hidden');
      else node.setAttribute('aria-hidden', 'true');
    });
    visuals.forEach((node, i) => node.classList.toggle('is-active', i === index));
    if (activeNumber) activeNumber.textContent = String(index + 1).padStart(2, '0');
    if (sideNumber) sideNumber.textContent = String(index + 1).padStart(2, '0');
    if (progressBar) progressBar.style.width = `${((index + 1) / scenes.length) * 100}%`;
    if (stage) {
      const scene = scenes[index];
      stage.style.background = `radial-gradient(circle at 74% 49%, ${scene.glow}, transparent 36%), linear-gradient(115deg, ${scene.bg}, #f7f0e5)`;
      stage.style.setProperty('--scene-ink', scene.ink);
    }
  }
  function updateStory() {
    storyRAF = 0;
    if (!story || !stage) return;
    const rect = story.getBoundingClientRect();
    const scrollable = Math.max(1, story.offsetHeight - window.innerHeight);
    const progress = clamp(-rect.top / scrollable, 0, 1);
    // The pinned section gives each flavour roughly one viewport of scroll time.
    const next = Math.min(scenes.length - 1, Math.floor(progress * scenes.length + 0.00001));
    activateScene(next);
  }
  function requestStoryUpdate() {
    if (!storyRAF) storyRAF = window.requestAnimationFrame(updateStory);
  }
  if (story) {
    activateScene(0);
    window.addEventListener('scroll', requestStoryUpdate, { passive: true });
    window.addEventListener('resize', requestStoryUpdate, { passive: true });
    requestStoryUpdate();
  }

  // Header treatment responds to page position.
  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 70);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Reveal sections as they enter view; show everything if observer is unavailable.
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealNodes.forEach((node, i) => {
      node.style.transitionDelay = `${Math.min(i % 4, 3) * 65}ms`;
      observer.observe(node);
    });
  } else {
    revealNodes.forEach((node) => node.classList.add('is-revealed'));
  }

  // Subtle pointer parallax makes the hero jars feel dimensional without hijacking scroll.
  const hero = document.querySelector('.hero-art');
  if (hero && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    const jars = [...hero.querySelectorAll('.hero-jar')];
    hero.addEventListener('pointermove', (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      jars.forEach((jar, index) => {
        const depth = (index + 1) * 2.4;
        jar.style.marginLeft = `${x * depth}px`;
        jar.style.marginTop = `${y * depth}px`;
      });
    });
    hero.addEventListener('pointerleave', () => jars.forEach((jar) => {
      jar.style.marginLeft = '';
      jar.style.marginTop = '';
    }));
  }
})();
