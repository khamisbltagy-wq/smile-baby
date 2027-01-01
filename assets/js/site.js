/* الصفحة العامة — كتالوج الأصناف (عربي/إنجليزي) */
(function () {
  'use strict';
  const A = window.App;
  const T = A.i18n.t;
  const P = A.i18n.pick;
  const S = A.site;
  const state = { cat: 'all', q: '' };
  let all = [];

  const $ = id => document.getElementById(id);
  const grid = $('grid'), chips = $('chips'), tools = $('tools'), emptyState = $('emptyState');
  const search = $('search'), syncEl = $('sync'), demoNote = $('demoNote');

  function waLink(name) {
    const msg = A.i18n.lang === 'en'
      ? 'Hello, I would like to order: ' + name
      : 'مرحبا، عايز أطلب: ' + name;
    return S.whatsapp ? 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(msg) : '#';
  }

  function pill(p) {
    const qty = A.num(p.qty_available) + ' ' + (p.unit || '');
    if (p.stock_state === 'out') return '<span class="pill pill--out">' + T('stock.out') + '</span>';
    if (p.stock_state === 'low') return '<span class="pill pill--low">' + T('stock.low') + ' · ' + qty + '</span>';
    return '<span class="pill pill--in">' + T('stock.in') + ' · ' + qty + '</span>';
  }

  function card(p) {
    const price = p.price != null
      ? '<span class="price">' + A.num(p.price) + '<small> ' + (A.i18n.lang === 'en' ? 'EGP' : 'ج.م') + '</small></span>'
      : '<span class="price price--ask">' + T('price.ask') + '</span>';
    const action = p.stock_state === 'out'
      ? '<span class="btn btn--ghost btn--sm is-off">' + T('order.unavailable') + '</span>'
      : '<a class="btn btn--soft btn--sm" href="' + waLink(P(p, 'name')) + '" target="_blank" rel="noopener">' + T('order.short') + '</a>';
    return '<article class="card product reveal">' +
      '<div class="product__art">' + A.art.svg(p.art_key || 'classic') + '</div>' +
      '<div class="product__body">' +
        '<div class="product__head"><h3>' + A.esc(P(p, 'name')) + '</h3><span class="tag">' + A.esc(P(p, 'category')) + '</span></div>' +
        (P(p, 'description') ? '<p class="product__desc">' + A.esc(P(p, 'description')) + '</p>' : '') +
        (p.pack_size ? '<div class="product__meta"><span class="meta">' + A.esc(p.pack_size) + '</span></div>' : '') +
        '<div class="product__foot">' + price + pill(p) + '</div>' +
        action +
      '</div></article>';
  }

  function render() {
    const q = state.q.trim().toLowerCase();
    const rows = all.filter(p => {
      if (state.cat !== 'all' && P(p, 'category') !== state.cat) return false;
      if (!q) return true;
      return (P(p, 'name') + ' ' + P(p, 'description') + ' ' + P(p, 'category')).toLowerCase().includes(q);
    });
    emptyState.hidden = all.length > 0;
    tools.hidden = all.length === 0;
    grid.hidden = all.length === 0;
    const sync = document.getElementById('sync');
    if (sync) sync.parentElement.hidden = all.length === 0;
    if (!all.length) { grid.innerHTML = ''; return; }
    grid.innerHTML = rows.length ? rows.map(card).join('')
      : '<div class="empty"><b>' + T('products.noresults') + '</b></div>';
    observe(grid.querySelectorAll('.reveal'));
  }

  function renderChips() {
    const cats = ['all'].concat(Array.from(new Set(all.map(p => P(p, 'category')))).filter(Boolean));
    if (state.cat !== 'all' && !cats.includes(state.cat)) state.cat = 'all';
    chips.innerHTML = cats.map(c => {
      const n = c === 'all' ? all.length : all.filter(p => P(p, 'category') === c).length;
      return '<button class="chip' + (state.cat === c ? ' is-on' : '') + '" data-cat="' + A.esc(c) + '">' +
        (c === 'all' ? T('products.all') : A.esc(c)) + '<span class="chip__n">' + n + '</span></button>';
    }).join('');
  }

  /* الحركة: ظهور العناصر مرة واحدة عند الوصول ليها */
  let io = null;
  function motionOn() {
    try { return 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }
  function observe(nodes) {
    if (!('IntersectionObserver' in window)) { nodes.forEach(n => n.classList.add('is-in')); return; }
    if (!io) {
      io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    }
    nodes.forEach((n, i) => {
      if (n.classList.contains('is-in')) return;
      n.style.transitionDelay = Math.min(i, 6) * 60 + 'ms';
      io.observe(n);
    });
  }

  /* شريط الطلب بيتخبى لما الفوتر يبان */
  const sticky = $('stickyCta'), footer = document.querySelector('.site-footer');
  if (sticky && footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => {
      sticky.classList.toggle('is-hidden', es[0].isIntersecting);
    }, { threshold: .12 }).observe(footer);
  }

  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.cat = b.dataset.cat;
    chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('is-on', c === b));
    render();
  });

  let timer = null;
  search.addEventListener('input', e => {
    state.q = e.target.value;
    clearTimeout(timer);
    timer = setTimeout(render, 110);
  });

  function wireLinks() {
    document.querySelectorAll('[data-wa]').forEach(a => {
      a.href = S.whatsapp ? 'https://wa.me/' + S.whatsapp + '?text=' +
        encodeURIComponent(A.i18n.lang === 'en' ? 'Hello, I would like to ask about Smile Baby products' : 'مرحبا، عايز أستفسر عن أصناف سمايل بيبي') : '#';
      if (!S.whatsapp) a.addEventListener('click', e => e.preventDefault());
    });
    document.querySelectorAll('[data-tel]').forEach(a => {
      a.href = 'tel:' + (S.phoneDisplay || '').replace(/\s/g, '');
      a.setAttribute('dir', 'ltr');
    });
    document.querySelectorAll('[data-phone]').forEach(n => { n.textContent = S.phoneDisplay || ''; });
    document.querySelectorAll('[data-year]').forEach(n => { n.textContent = new Date().getFullYear(); });
  }

  function refreshStatic() {
    search.placeholder = T('products.search');
    search.setAttribute('aria-label', T('products.search'));
    syncEl.textContent = A.store.isDemo ? T('sync.demo') :
      T('sync.updated') + ' ' + new Date().toLocaleTimeString(A.i18n.lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
  }

  A.i18n.onChange(function () {
    renderChips(); render(); wireLinks(); refreshStatic();
  });

  (async function init() {
    if (motionOn()) document.documentElement.classList.add('motion');
    if (A.store.isDemo) demoNote.hidden = false;
    wireLinks();
    try {
      all = await A.store.catalog();
    } catch (e) {
      all = [];
      emptyState.hidden = true;
      grid.hidden = false;
      grid.innerHTML = '<div class="empty"><b>' + A.esc(e.message) + '</b></div>';
    }
    renderChips();
    render();
    refreshStatic();
    observe(document.querySelectorAll('.reveal'));
  })();
})();
