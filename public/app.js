(() => {
  'use strict';
  const doc = document;
  if (doc.documentElement) doc.documentElement.classList.remove('no-js');
  const menu = doc.querySelector('.menu-toggle');
  const nav = doc.querySelector('#navigation');
  if (menu && nav) {
    const header = doc.querySelector('.header');
    const scrim = doc.querySelector('.nav-scrim');
    const background = [...doc.querySelectorAll('main, .footer, .quick-contact')];
    const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
    function setMenu(open, restoreFocus = false) {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('open', open);
      if (doc.documentElement) doc.documentElement.classList.toggle('nav-open', open);
      if (scrim) scrim.hidden = !open;
      background.forEach(node => { node.inert = open; });
      if (open) nav.scrollTop = 0;
      else if (restoreFocus) menu.focus();
    }
    menu.addEventListener('click', () => setMenu(!isOpen()));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    doc.addEventListener('click', e => {
      if (isOpen() && !menu.contains(e.target) && !nav.contains(e.target)) setMenu(false, e.target === scrim);
    });
    doc.addEventListener('focusin', e => {
      if (isOpen() && header && !header.contains(e.target)) setMenu(false);
    });
    const desktopNav = window.matchMedia('(min-width: 1221px)');
    if (desktopNav.addEventListener) desktopNav.addEventListener('change', e => { if (e.matches) setMenu(false); });
    doc.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen()) setMenu(false, true);
    });
  }
  // Five-slide full-bleed campaign. A directional slide is paired with a
  // compact story-style progress rail. Only active CTAs / keyboard focus
  // temporarily suspend autoplay: a mouse resting on artwork does not.
  const slider = doc.querySelector('#home-slider');
  if (slider) {
    const slides = [...slider.querySelectorAll('[data-slide]')];
    const dots = [...slider.querySelectorAll('[data-slide-to]')];
    const controls = doc.querySelector('#slider-controls');
    const stage = doc.querySelector('#slide-stage');
    const previous = doc.querySelector('#slide-prev');
    const next = doc.querySelector('#slide-next');
    const play = doc.querySelector('#slide-play');
    const counter = doc.querySelector('#slide-count');
    const status = doc.querySelector('#slide-status');
    if (slides.length > 1 && dots.length === slides.length && controls && stage && previous && next && play && counter && status) {
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const duration = 6000;
      const clock = () => window.performance ? window.performance.now() : Date.now();
      const transitionClasses = ['is-entering-next', 'is-entering-prev', 'is-exiting-next', 'is-exiting-prev'];
      let current = 0, timer = null, started = 0, remaining = duration;
      let paused = motion.matches, hoveredAction = false, focused = false, touching = false, onscreen = true;
      let touchStart = null;
      function stopTimer() {
        if (timer !== null) {
          window.clearTimeout(timer);
          remaining = Math.max(0, remaining - (clock() - started));
          timer = null;
        }
      }
      function synchronize() {
        const allowed = !paused && !hoveredAction && !focused && !touching && onscreen && !doc.hidden;
        if (!allowed) stopTimer();
        else if (timer === null) {
          started = clock();
          timer = window.setTimeout(() => {
            timer = null;
            showSlide(current + 1, false, 1);
          }, remaining);
        }
        slider.classList.toggle('is-rotating', timer !== null);
      }
      function updatePlay() {
        play.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
        play.setAttribute('aria-pressed', String(paused));
        play.textContent = paused ? '▶' : 'Ⅱ';
      }
      function setPaused(value) {
        paused = value;
        updatePlay();
        synchronize();
      }
      function showSlide(index, announce, direction = 0) {
        stopTimer();
        const prior = current;
        const target = (index % slides.length + slides.length) % slides.length;
        const changed = target !== prior;
        current = target;
        remaining = duration;
        slides.forEach((slide, i) => {
          const active = i === current;
          transitionClasses.forEach(name => slide.classList.toggle(name, false));
          slide.classList.toggle('is-active', active);
          slide.setAttribute('aria-hidden', String(!active));
          slide.inert = !active;
          if (changed && active) slide.classList.toggle(direction < 0 ? 'is-entering-prev' : 'is-entering-next', true);
          if (changed && i === prior) slide.classList.toggle(direction < 0 ? 'is-exiting-prev' : 'is-exiting-next', true);
          dots[i].classList.toggle('is-active', active);
          dots[i].setAttribute('aria-current', String(active));
        });
        counter.textContent = (current + 1) + ' / ' + slides.length;
        if (announce) status.textContent = 'Showing ' + slides[current].getAttribute('aria-label');
        synchronize();
      }
      function choose(index, direction) {
        // A deliberate swipe or direct selection starts a fresh interval, but
        // never overrides a customer's explicit pause or reduced-motion choice.
        if ((index % slides.length + slides.length) % slides.length === current) return;
        showSlide(index, true, direction);
      }
      function actionTarget(target) {
        const link = target && target.closest && target.closest('a[href], button');
        return link && stage.contains(link);
      }
      controls.hidden = false;
      slider.classList.toggle('is-enhanced', true);
      previous.addEventListener('click', () => choose(current - 1, -1));
      next.addEventListener('click', () => choose(current + 1, 1));
      dots.forEach((dot, i) => dot.addEventListener('click', () => choose(i, i < current ? -1 : 1)));
      play.addEventListener('click', () => { focused = false; setPaused(!paused); });
      stage.addEventListener('pointerover', e => {
        if (e.pointerType !== 'touch' && actionTarget(e.target)) { hoveredAction = true; synchronize(); }
      });
      stage.addEventListener('pointerout', e => {
        if (e.pointerType !== 'touch' && !actionTarget(e.relatedTarget)) { hoveredAction = false; synchronize(); }
      });
      stage.addEventListener('pointerleave', () => { hoveredAction = false; synchronize(); });
      slider.addEventListener('focusin', e => {
        // Pause for keyboard focus or for a focused slide CTA. Pointer focus
        // on a progress indicator must not permanently stop the carousel.
        const target = e.target;
        focused = !!(target && (actionTarget(target) || (target.matches && target.matches(':focus-visible'))));
        synchronize();
      });
      slider.addEventListener('focusout', e => {
        if (!slider.contains(e.relatedTarget)) { focused = false; synchronize(); }
      });
      slider.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          if (stage.contains(e.target)) next.focus();
          focused = true;
          choose(current + (e.key === 'ArrowLeft' ? -1 : 1), e.key === 'ArrowLeft' ? -1 : 1);
        }
      });
      stage.addEventListener('touchstart', e => {
        if (e.touches.length === 1) {
          touchStart = {x:e.touches[0].clientX, y:e.touches[0].clientY};
          touching = true;
        } else { touchStart = null; touching = false; }
        synchronize();
      }, {passive:true});
      stage.addEventListener('touchend', e => {
        touching = false;
        if (touchStart && e.changedTouches.length) {
          const dx = e.changedTouches[0].clientX - touchStart.x;
          const dy = e.changedTouches[0].clientY - touchStart.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.35) choose(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }
        touchStart = null;
        synchronize();
      }, {passive:true});
      stage.addEventListener('touchcancel', () => { touchStart = null; touching = false; synchronize(); });
      doc.addEventListener('visibilitychange', synchronize);
      if (motion.addEventListener) motion.addEventListener('change', e => {
        if (e.matches) setPaused(true);
      });
      if (typeof window.IntersectionObserver === 'function') {
        const observer = new window.IntersectionObserver(entries => {
          onscreen = entries[0].isIntersecting;
          synchronize();
        }, {threshold:0.15});
        observer.observe(slider);
      }
      updatePlay();
      showSlide(0, false);
    }
  }
  // Progressive enhancement: no JS and reduced-motion visitors get a static logo row.
  const marquee = doc.querySelector('.marquee-viewport');
  const marqueeToggle = doc.querySelector('.marquee-toggle');
  const marqueeLabel = doc.querySelector('.marquee-label');
  const marqueeIcon = doc.querySelector('.marquee-icon');
  if (marquee && marqueeToggle && marqueeLabel && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    marquee.classList.toggle('is-animated', true);
    marqueeToggle.hidden = false;
    marqueeToggle.addEventListener('click', () => {
      const paused = marqueeToggle.getAttribute('aria-pressed') !== 'true';
      marquee.classList.toggle('is-paused', paused);
      marqueeToggle.setAttribute('aria-pressed', String(paused));
      marqueeToggle.setAttribute('aria-label', paused ? 'Resume scrolling brands' : 'Pause scrolling brands');
      marqueeLabel.textContent = paused ? 'Resume' : 'Pause';
      if (marqueeIcon) marqueeIcon.textContent = paused ? '▶' : 'Ⅱ';
    });
  }
  // The footer has its own direct contact actions; avoid overlapping them.
  const footerConnect = doc.querySelector('.footer-connect');
  const quickContact = doc.querySelector('.quick-contact');
  if (footerConnect && quickContact && typeof window.IntersectionObserver === 'function') {
    const observer = new window.IntersectionObserver(entries => {
      quickContact.classList.toggle('footer-contact-visible', entries[0].isIntersecting);
    }, {threshold: 0.2});
    observer.observe(footerConnect);
  }
  doc.querySelectorAll('.year').forEach(node => { node.textContent = new Date().getFullYear(); });
  const filters = [...doc.querySelectorAll('.filter')];
  const search = doc.querySelector('#catalog-search');
  const cards = [...doc.querySelectorAll('#catalog .category')];
  const count = doc.querySelector('#catalog-count');
  const empty = doc.querySelector('#catalog-empty');
  const reset = doc.querySelector('#catalog-reset');
  const clearFilters = doc.querySelector('#catalog-clear');
  const catalog = doc.querySelector('#catalog');
  if (filters.length && search && cards.length && count && empty) {
    let selected = 'all';
    function applyFilters() {
      const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let visible = 0;
      for (const card of cards) {
        const allowed = selected === 'all' || card.dataset.category === selected;
        const matches = words.every(word => card.dataset.search.includes(word));
        card.hidden = !(allowed && matches);
        if (!card.hidden) visible++;
      }
      count.textContent = visible + (visible === 1 ? ' category' : ' categories');
      empty.hidden = visible > 0;
      if (catalog) catalog.dataset.visibleCount = String(visible);
      if (clearFilters) clearFilters.hidden = selected === 'all' && words.length === 0;
      filters.forEach(button => {
        const active = button.dataset.filter === selected;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    }
    filters.forEach(button => button.addEventListener('click', () => {
      selected = button.dataset.filter; applyFilters();
    }));
    search.addEventListener('input', applyFilters);
    const resetFilters = () => { selected = 'all'; search.value = ''; applyFilters(); search.focus(); };
    if (reset) reset.addEventListener('click', resetFilters);
    if (clearFilters) clearFilters.addEventListener('click', resetFilters);
    // A direct category link must reveal the intended card, even after filtering.
    function revealAnchor(hash) {
      let target;
      try { target = decodeURIComponent((hash || '').slice(1)); } catch { return; }
      if (target !== 'browse' && target !== 'catalog' && target !== 'brands' && !cards.some(card => card.id === target)) return;
      selected = 'all'; search.value = ''; applyFilters();
    }
    if (window.addEventListener) {
      window.addEventListener('hashchange', () => revealAnchor(window.location.hash));
      doc.addEventListener('click', e => {
        const link = e.target && e.target.closest && e.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href');
        if (!href) return;
        const dest = new URL(href, window.location.href);
        if (dest.origin === window.location.origin && dest.pathname === window.location.pathname && dest.hash) revealAnchor(dest.hash);
      });
    }
    applyFilters();
  }
  const form = doc.querySelector('#enquiry-form');
  if (form) {
    const interest = doc.querySelector('#interest');
    const model = doc.querySelector('#model');
    const financeSelect = doc.querySelector('#finance-select');
    const financeProvider = doc.querySelector('#finance-provider');
    const exchangeFields = doc.querySelector('#exchange-fields');
    const exchangeCondition = doc.querySelector('#exchange-condition');
    const exchangeNew = doc.querySelector('#exchange-new');
    const modelLabel = doc.querySelector('#model-label');
    const message = doc.querySelector('#message');
    const messageCount = doc.querySelector('#message-count');
    const preview = doc.querySelector('#message-preview');
    const previewCopy = doc.querySelector('#preview-copy');
    const waLink = doc.querySelector('#wa-link');
    const copy = doc.querySelector('#copy-message');
    const copyStatus = doc.querySelector('#copy-status');
    const query = new URLSearchParams(window.location.search);
    const requested = query.get('interest');
    if (requested && Array.from(interest.options).some(option => option.value === requested)) {
      interest.value = requested;
    }
    const brand = query.get('brand');
    if (brand) model.value = brand.slice(0, 80);
    // Repair shortcuts prepare editable questions, never submit anything.
    const repairQuestions = new Map([
      ['display', 'I would like to ask about a display or touchscreen issue. Can you advise on assessment?'],
      ['battery', 'I would like to ask about battery life or performance. Can you advise on assessment?'],
      ['charging', 'I would like to ask about a charging or port issue. Can you advise on assessment?'],
      ['other', 'I would like to ask about a mobile phone repair. Can you advise on assessment?']
    ]);
    if (interest.value === 'Mobile repair' && repairQuestions.has(query.get('issue'))) {
      message.value = repairQuestions.get(query.get('issue'));
    }
    const updateMessageCount = () => {
      if (messageCount) messageCount.textContent = message.value.length + ' / 400 characters';
    };
    message.addEventListener('input', updateMessageCount);
    updateMessageCount();
    if (financeSelect && financeProvider) {
      const provider = query.get('provider');
      if (provider && Array.from(financeProvider.options).some(option => option.value === provider)) financeProvider.value = provider;
      const updateFinance = () => {
        const enabled = interest.value === 'EMI';
        financeSelect.hidden = !enabled;
        financeProvider.disabled = !enabled;
      };
      interest.addEventListener('input', updateFinance);
      interest.addEventListener('change', updateFinance);
      financeProvider.addEventListener('change', clearPreview);
      updateFinance();
    }
    if (exchangeFields && exchangeCondition && exchangeNew && modelLabel) {
      const updateExchange = () => {
        const enabled = interest.value === 'Exchange';
        exchangeFields.hidden = !enabled;
        exchangeCondition.disabled = !enabled;
        exchangeNew.disabled = !enabled;
        modelLabel.textContent = enabled ? 'Old mobile brand or model (optional)' : interest.value === 'Gift items' ? 'Gift item or occasion (optional)' : interest.value === 'Accessories' ? 'Accessory type or phone model (optional)' : 'Brand or model (optional)';
        model.placeholder = enabled ? 'E.g. Samsung Galaxy or iPhone model' : interest.value === 'Gift items' ? 'E.g. Birthday gift or festival gift' : interest.value === 'Accessories' ? 'E.g. Phone case or charger' : 'E.g. iPhone, vivo or Casio Vintage';
        clearPreview();
      };
      interest.addEventListener('input', updateExchange);
      interest.addEventListener('change', updateExchange);
      exchangeCondition.addEventListener('change', clearPreview);
      exchangeNew.addEventListener('input', clearPreview);
      updateExchange();
    }
    function clearPreview() { preview.hidden = true; copyStatus.textContent = ''; }
    [interest, model, message].forEach(input => input.addEventListener('input', clearPreview));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!interest.value) { interest.focus(); return; }
      const body = [
        'Hello KP Times & Mobiles!',
        'I would like to enquire about: ' + interest.value + '.',
        model.value.trim() && (interest.value === 'Exchange' ? 'Old mobile brand / model: ' : interest.value === 'Gift items' ? 'Gift item / occasion: ' : interest.value === 'Accessories' ? 'Accessory / phone model: ' : 'Brand / model: ') + model.value.trim(),
        interest.value === 'Exchange' && exchangeCondition && exchangeCondition.value && 'Old mobile condition: ' + exchangeCondition.value,
        interest.value === 'Exchange' && exchangeNew && exchangeNew.value.trim() && 'New phone of interest: ' + exchangeNew.value.trim(),
        interest.value === 'EMI' && financeProvider && financeProvider.value && 'Preferred finance provider: ' + financeProvider.value,
        message.value.trim() && 'Question: ' + message.value.trim(),
        'Please share the current details. Thank you!'
      ].filter(Boolean).join('\n');
      previewCopy.textContent = body;
      waLink.href = 'https://wa.me/919849835925?text=' + encodeURIComponent(body);
      copyStatus.textContent = '';
      preview.hidden = false;
      waLink.focus({preventScroll:true});
      preview.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
    });
    copy.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(previewCopy.textContent);
        copyStatus.textContent = 'Message copied.';
      } catch {
        copyStatus.textContent = 'Please select and copy the message above.';
      }
    });
  }
})();
