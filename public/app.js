(() => {
  'use strict';
  const doc = document;
  const menu = doc.querySelector('.menu-toggle');
  const nav = doc.querySelector('#navigation');
  if (menu && nav) {
    function setMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('open', open);
    }
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    doc.addEventListener('click', e => {
      if (menu.getAttribute('aria-expanded') === 'true' && !menu.contains(e.target) && !nav.contains(e.target)) setMenu(false);
    });
    const desktopNav = window.matchMedia('(min-width: 1221px)');
    if (desktopNav.addEventListener) desktopNav.addEventListener('change', e => { if (e.matches) setMenu(false); });
    doc.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false); menu.focus();
      }
    });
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
    if (reset) reset.addEventListener('click', () => { selected = 'all'; search.value = ''; applyFilters(); search.focus(); });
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
        modelLabel.textContent = enabled ? 'Old mobile brand or model (optional)' : 'Brand or model (optional)';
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
        model.value.trim() && (interest.value === 'Exchange' ? 'Old mobile brand / model: ' : 'Brand / model: ') + model.value.trim(),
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
