/* ============================================================
   سمايل بيبي — لوحة الإدارة (خاصة بصاحب الحساب)
   ============================================================ */
(function () {
  'use strict';
  const A = window.App;
  const $ = id => document.getElementById(id);
  const state = { user: null, route: 'dashboard' };
  const view = () => $('view');

  const DIRS = { in: 'وارد', out: 'صادر' };
  const REASONS = ['شراء', 'بيع', 'تسوية', 'تالف', 'مرتجع', 'رصيد افتتاحي'];
  const ART = ['classic', 'twist', 'sandwich', 'filled', 'confetti', 'stick', 'gift', 'mini'];
  const KINDS = { asset: 'أصول', liability: 'التزامات', equity: 'حقوق ملكية', income: 'إيرادات', expense: 'مصروفات' };
  const STATUS = { active: 'على رأس العمل', on_leave: 'إجازة', left: 'انتهى' };

  const esc = A.esc, money = A.money, num = A.num, date = A.date;

  /* ---------------- عناصر واجهة ---------------- */
  function kpi(label, value, hint, tone) {
    return '<div class="kpi' + (tone ? ' kpi--' + tone : '') + '">' +
      '<div class="kpi__label">' + esc(label) + '</div>' +
      '<div class="kpi__value">' + value + '</div>' +
      (hint ? '<div class="kpi__hint">' + esc(hint) + '</div>' : '') + '</div>';
  }
  function card(title, body, action) {
    return '<section class="card"><div class="card__head"><h2>' + esc(title) + '</h2>' + (action || '') + '</div>' +
      '<div class="card__body">' + body + '</div></section>';
  }
  function emptyState(icon, title, text, ctaLabel, action) {
    return '<div class="empty-state"><div class="empty-state__ico">' + A.icon(icon, 24) + '</div>' +
      '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' +
      (ctaLabel ? '<button class="btn btn--primary" data-act="' + action + '">' + A.icon('plus', 16) + ' ' + esc(ctaLabel) + '</button>' : '') +
      '</div>';
  }
  function table(columns, rows) {
    if (!rows.length) return '';
    return '<div class="table-wrap"><table class="table"><thead><tr>' +
      columns.map(c => '<th' + (c.cls ? ' class="' + c.cls + '"' : '') + '>' + esc(c.label) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(r => '<tr>' +
        columns.map(c => '<td' + (c.cls ? ' class="' + c.cls + '"' : '') + '>' + c.cell(r) + '</td>').join('') +
        '</tr>').join('') + '</tbody></table></div>';
  }

  /* ---------------- نافذة ---------------- */
  const modalRoot = () => $('modalRoot');
  function closeModal() { const m = modalRoot(); if (!m) return; m.classList.remove('is-open'); m.innerHTML = ''; }
  function openModal(opts) {
    const fields = opts.fields || [];
    const body = opts.body || fields.map(f => fieldHTML(f, (opts.values || {})[f.name])).join('');
    const root = modalRoot();
    root.innerHTML = '<div class="modal-backdrop" data-close></div><div class="modal" role="dialog" aria-modal="true">' +
      '<div class="modal__head"><h3>' + esc(opts.title) + '</h3><button class="btn--icon" data-close aria-label="إغلاق">' + A.icon('x', 18) + '</button></div>' +
      '<form id="modalForm"><div class="modal__body">' + (opts.intro ? '<p class="small muted" style="margin-bottom:14px">' + opts.intro + '</p>' : '') +
      '<div class="form-grid">' + body + '</div></div>' +
      '<div class="modal__foot"><button class="btn btn--primary" type="submit">' + esc(opts.submit || 'حفظ') + '</button>' +
      '<button class="btn btn--ghost" type="button" data-close>إلغاء</button></div></form></div>';
    root.classList.add('is-open');
    root.querySelectorAll('[data-close]').forEach(n => n.addEventListener('click', closeModal));
    const form = $('modalForm');
    if (opts.onReady) opts.onReady(form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true;
      try {
        const data = opts.collect ? opts.collect(form) : collect(fields, form);
        await opts.onSubmit(data, form);
        closeModal();
      } catch (err) {
        A.toast(err.message || 'حصل خطأ', 'err');
        btn.disabled = false;
      }
    });
  }
  function fieldHTML(f, value) {
    const v = value == null ? (f.value == null ? '' : f.value) : value;
    const wrap = 'field' + (f.full ? ' field--full' : '');
    if (f.type === 'checkbox') {
      return '<div class="' + wrap + '"><label class="check"><input type="checkbox" name="' + f.name + '"' + (v ? ' checked' : '') + '> ' + esc(f.label) + '</label></div>';
    }
    let input;
    if (f.type === 'select') {
      input = '<select name="' + f.name + '"' + (f.required ? ' required' : '') + '>' +
        (f.placeholder ? '<option value="">' + esc(f.placeholder) + '</option>' : '') +
        f.options.map(o => '<option value="' + esc(o.v) + '"' + (String(o.v) === String(v) ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') +
        '</select>';
    } else if (f.type === 'textarea') {
      input = '<textarea name="' + f.name + '"' + (f.required ? ' required' : '') + '>' + esc(v) + '</textarea>';
    } else {
      input = '<input type="' + (f.type || 'text') + '" name="' + f.name + '" value="' + esc(v) + '"' +
        (f.step ? ' step="' + f.step + '"' : '') + (f.min != null ? ' min="' + f.min + '"' : '') +
        (f.required ? ' required' : '') + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + '>';
    }
    return '<div class="' + wrap + '"><label>' + esc(f.label) + '</label>' + input +
      (f.hint ? '<span class="hint">' + esc(f.hint) + '</span>' : '') + '</div>';
  }
  function collect(fields, form) {
    const out = {};
    fields.forEach(f => {
      const el = form.querySelector('[name="' + f.name + '"]');
      if (!el) return;
      if (f.type === 'checkbox') out[f.name] = el.checked;
      else if (f.type === 'number') out[f.name] = el.value === '' ? null : Number(el.value);
      else out[f.name] = el.value === '' ? null : el.value;
    });
    return out;
  }
  function confirmDelete(text, onYes) {
    openModal({
      title: 'تأكيد الحذف', submit: 'احذف',
      body: '<p style="grid-column:1/-1;font-size:.92rem">' + esc(text) + '</p>',
      onSubmit: async () => { await onYes(); }
    });
  }

  /* ---------------- شاشات قبل الدخول ---------------- */
  function renderConnect() {
    const step = (n, title, body) =>
      '<div class="setup2__step"><div class="setup2__n">' + n + '</div><div><h4>' + title + '</h4>' + body + '</div></div>';
    document.body.innerHTML = '<div class="auth"><div class="auth__card auth__card--wide">' +
      brandHTML() +
      '<h2>قاعدة البيانات لسه مش متوصلة</h2>' +
      '<p class="lead">الموقع شغال، بس لوحة الإدارة محتاجة مكان تحفظ فيه المخزون والحسابات. بنستخدم Supabase، وده مجاني ومش محتاج كارت. الخطوات دي مرة واحدة بس، وبتاخد حوالي ١٠ دقايق.</p>' +
      '<div class="setup2">' +
      step('1', 'اعمل حساب ومشروع على Supabase',
        '<p>افتح <bdi>supabase.com</bdi> ودوس <bdi><b>Start your project</b></bdi>، وسجّل بحساب جوجل بتاعك.</p>' +
        '<p>بعدين <bdi><b>New project</b></bdi>: اسم زي <code>smile-baby</code> وكلمة سر لقاعدة البيانات احفظها في مكان آمن، ومنطقة قريبة لمصر زي <code>Frankfurt</code>، واستنى دقيقة لحد ما يخلص.</p>') +
      step('2', 'شغّل ملف الجداول',
        '<p>من القائمة اللي على الشمال افتح <b>SQL Editor</b> وبعدها <b>New query</b></p>' +
        '<p>افتح ملف <code>supabase/schema.sql</code> من ملفات المشروع، اختار كله (<code>Ctrl+A</code>) وانسخه، والصقه في الصفحة، ودوس <b>Run</b>.</p>' +
        '<p class="hint">لو ظهر <bdi><b>Success. No rows returned</b></bdi> يبقى تمام. الملف آمن لو شغلته أكتر من مرة.</p>') +
      step('3', 'حط المفتاحين في الإعدادات',
        '<p>من <b>Settings</b> وبعدها <b>API</b>: هتلاقي <code>Project URL</code> و<code>anon public key</code></p>' +
        '<p>افتح ملف <code>assets/js/config.js</code> وحطهم مكان <code>url</code> و<code>anonKey</code>.</p>' +
        '<p class="hint">مفتاح <code>anon</code> مش سر، ومن حقه يبان في كود الموقع. الحماية في قاعدة البيانات نفسها.</p>') +
      step('4', 'اعمل حساب الدخول بتاعك',
        '<p>من Supabase: <b>Authentication</b> ثم <b>Users</b> وبعدها <b>Add user</b> ثم <bdi><b>Create new user</b></bdi>. حط إيميلك وكلمة سر، وعلّم على <bdi><b>Auto Confirm User</b></bdi>.</p>' +
        '<p>بعد كده اعمل تحديث للصفحة دي، وسجّل دخول بنفس الإيميل وكلمة السر.</p>') +
      step('5', 'فعّل حسابك كمدير',
        '<p>أول ما تسجل دخول، الصفحة هتقولك إن الحساب لسه مش مفعّل، وهتعرض سطر جاهز فيه إيميلك. شغّله في <b>SQL Editor</b> وبعدها اعمل تحديث.</p>' +
        '<pre class="sql">select public.grant_admin(\'your@email.com\');</pre>') +
      step('6', 'اقفل التسجيل',
        '<p>من <b>Authentication</b> ثم <b>Sign In / Providers</b> اقفل <bdi><b>Allow new users to sign up</b></bdi>. كده محدش غيرك يقدر يعمل حساب.</p>') +
      '</div>' +
      '<div class="alert alert--info" style="margin-top:18px">' + A.icon('lock', 18) +
      '<span>بعد كل ده: المخزون والحسابات والموظفين مش بيشوفهم غيرك. مفيش أي حاجة خاصة بتظهر في الصفحة العامة.</span></div>' +
      '<div class="setup2__help">' +
      '<b>لو حصلت مشكلة:</b>' +
      '<ul>' +
      '<li><b>مش لاقي Settings؟</b> دوّر على أيقونة الترس آخر القائمة اللي على الشمال.</li>' +
      '<li><b>نسيت كلمة سر قاعدة البيانات؟</b> مش مشكلة، الموقع مش محتاجها، وممكن تعملها من جديد من Settings ثم Database.</li>' +
      '<li><b>لسه بتشوف الشاشة دي بعد ما حطيت المفتاحين؟</b> اتأكد إن الملف اتحفظ، واعمل تحديث للصفحة بـ<code>Ctrl+Shift+R</code>.</li>' +
      '<li><b>الموقع فضل فاضي؟</b> ده طبيعي، لأن الأصناف بتتضاف من لوحة الإدارة بعد ما تدخل.</li>' +
      '</ul></div>' +
      '<div class="auth__foot"><a href="../index.html">← رجوع للموقع</a></div>' +
      '</div></div>';
  }
  function brandHTML() {
    return '<div class="auth__brand"><span class="sidebar__mark">' +
      '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="13" width="20" height="24" rx="7.5" fill="#fff"/><path d="M14 25h20" stroke="#FBC6D1" stroke-width="1.6"/></svg>' +
      '</span><div><b>سمايل بيبي</b><small>لوحة الإدارة</small></div></div>';
  }
  function renderLogin(msg) {
    document.body.innerHTML = '<div class="auth"><div class="auth__card">' + brandHTML() +
      '<h2>دخول</h2><p class="lead">الصفحة دي خاصة بصاحب الحساب بس.</p>' +
      (msg ? '<div class="alert alert--err" style="margin-top:14px">' + A.icon('alert', 18) + '<span>' + esc(msg) + '</span></div>' : '') +
      '<form id="loginForm"><div class="field"><label>الإيميل</label><input type="email" name="email" required autocomplete="username"></div>' +
      '<div class="field"><label>كلمة السر</label><input type="password" name="password" required autocomplete="current-password"></div>' +
      '<button class="btn btn--primary" type="submit">دخول</button></form>' +
      '<div class="auth__foot"><a href="../index.html">← رجوع للموقع</a></div></div></div>';
    $('loginForm').addEventListener('submit', async e => {
      e.preventDefault();
      const btn = e.target.querySelector('button');
      btn.disabled = true; btn.textContent = 'بيدخل…';
      const fd = new FormData(e.target);
      try {
        await A.auth.signIn(fd.get('email'), fd.get('password'));
        await boot();
      } catch (err) {
        renderLogin(err.message);
      }
    });
  }
  function renderNotAdmin(user) {
    document.body.innerHTML = '<div class="auth"><div class="auth__card">' + brandHTML() +
      '<h2>الحساب مش مفعّل كمدير</h2>' +
      '<p class="lead">سجلت دخول بـ <b dir="ltr">' + esc(user.email) + '</b>، بس الحساب ده لسه مش مدير في قاعدة البيانات.</p>' +
      '<p class="lead" style="margin-top:12px">شغّل السطر ده مرة واحدة في <b>Supabase → SQL Editor</b>:</p>' +
      '<pre class="sql">select public.grant_admin(\'' + esc(user.email) + '\');</pre>' +
      '<p class="lead">بعدها اعمل تحديث للصفحة.</p>' +
      '<div style="display:flex;gap:10px;margin-top:16px"><button class="btn btn--primary" onclick="location.reload()">تحديث</button>' +
      '<button class="btn btn--ghost" id="outBtn">خروج</button></div></div></div>';
    $('outBtn').addEventListener('click', () => { A.auth.signOut(); boot(); });
  }

  /* ---------------- الهيكل ---------------- */
  const NAV = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: 'grid' },
    { id: 'products', label: 'الأصناف', icon: 'box' },
    { id: 'stock', label: 'المخزون', icon: 'down' },
    { id: 'movements', label: 'الحركة', icon: 'swap' },
    { id: 'sales', label: 'المبيعات', icon: 'receipt' },
    { id: 'purchases', label: 'المشتريات', icon: 'truck' },
    { id: 'accounts', label: 'الحسابات', icon: 'calc' },
    { id: 'hr', label: 'الموارد البشرية', icon: 'users' }
  ];
  function renderShell() {
    document.body.innerHTML = '<div class="shell">' +
      '<aside class="sidebar" id="sidebar">' +
      '<div class="sidebar__brand"><span class="sidebar__mark">' +
      '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="13" width="20" height="24" rx="7.5" fill="#fff"/><path d="M14 25h20" stroke="#FBC6D1" stroke-width="1.6"/></svg>' +
      '</span><div><b>سمايل بيبي</b><small>لوحة الإدارة</small></div></div>' +
      NAV.map(n => '<button class="nav-item" data-route="' + n.id + '">' + A.icon(n.icon, 19) + '<span>' + n.label + '</span></button>').join('') +
      '<div class="sidebar__foot"><b dir="ltr">' + esc(state.user.email) + '</b><span>البيانات محمية بحسابك</span>' +
      '<button class="nav-item" id="logoutBtn" style="margin-top:8px">' + A.icon('logout', 18) + '<span>خروج</span></button></div>' +
      '</aside>' +
      '<div class="main"><header class="topbar">' +
      '<button class="btn--icon menu-btn" id="menuBtn" aria-label="القائمة">' + A.icon('menu', 20) + '</button>' +
      '<div><h1 id="pageTitle">لوحة التحكم</h1><div class="topbar__sub" id="pageSub"></div></div>' +
      '<div class="topbar__actions"><a class="btn btn--ghost btn--sm" href="../index.html" target="_blank">الموقع</a>' +
      '<button class="btn--icon" id="refreshBtn" aria-label="تحديث">' + A.icon('swap', 18) + '</button></div>' +
      '</header><div class="content" id="view"></div></div></div>' +
      '<div class="modal-root" id="modalRoot"></div>';
    document.querySelectorAll('[data-route]').forEach(b => b.addEventListener('click', () => go(b.dataset.route)));
    $('logoutBtn').addEventListener('click', () => { A.auth.signOut(); boot(); });
    $('refreshBtn').addEventListener('click', () => go(state.route));
    $('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('is-open'));
  }
  function go(route) {
    if (!NAV.some(n => n.id === route)) route = 'dashboard';
    state.route = route;
    location.hash = '#/' + route;
    document.querySelectorAll('.nav-item[data-route]').forEach(b => b.classList.toggle('is-on', b.dataset.route === route));
    const nav = NAV.find(n => n.id === route);
    $('pageTitle').textContent = nav.label;
    $('sidebar').classList.remove('is-open');
    renderRoute(route);
  }
  async function renderRoute(route) {
    const v = view();
    v.innerHTML = '<div class="card"><div class="card__body"><p class="muted small">بيتحمّل…</p></div></div>';
    try {
      const fn = ROUTES[route];
      await fn(v);
    } catch (e) {
      v.innerHTML = '<div class="card"><div class="card__body"><div class="alert alert--err">' + A.icon('alert', 18) + '<span>' + esc(e.message) + '</span></div></div></div>';
    }
  }

  /* ---------------- البيانات المشتركة ---------------- */
  async function loadAll() {
    const [products, movements, sales, purchases, balances, employees, pl] = await Promise.all([
      A.store.products(), A.store.movements(50), A.store.sales(50), A.store.purchases(50),
      A.store.balances(), A.store.employees(), A.store.monthlyPL()
    ]);
    return { products, movements, sales, purchases, balances, employees, pl };
  }
  const monthStart = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10); };

  /* ---------------- الأقسام ---------------- */
  const ROUTES = {};

  ROUTES.dashboard = async function (v) {
    const d = await loadAll();
    const stockValue = d.products.reduce((s, p) => s + Number(p.qty_available || 0) * Number(p.price_cost || 0), 0);
    const low = d.products.filter(p => p.needs_reorder);
    const mStart = monthStart();
    const monthSales = d.sales.filter(s => s.sold_at >= mStart).reduce((s, x) => s + Number(x.total || 0), 0);
    const monthPurch = d.purchases.filter(p => p.bought_at >= mStart).reduce((s, x) => s + Number(x.total || 0), 0);
    const cash = (d.balances.find(b => b.code === '1001') || {}).balance || 0;
    const thisMonth = d.pl[0] || { income: 0, expense: 0 };

    if (!d.products.length && !d.sales.length && !d.purchases.length) {
      v.innerHTML = card('لوحة التحكم',
        emptyState('box', 'لسه مفيش بيانات', 'ابدأ بإضافة أصنافك، وبعدها سجّل حركة المخزون والمبيعات وهتلاقي الأرقام هنا بتتحدث لوحدها.',
          'أضف أول صنف', 'go-products'),
        '<a class="btn btn--primary btn--sm" href="#/products">الأصناف</a>');
      v.querySelector('[data-act="go-products"]').addEventListener('click', () => go('products'));
      return;
    }
    const kpis = '<div class="kpis">' +
      kpi('قيمة المخزون (بالتكلفة)', money(stockValue), d.products.length + ' صنف') +
      kpi('الخزينة', money(cash), 'رصيد النقدية') +
      kpi('مبيعات الشهر', money(monthSales), monthSales ? 'من ' + d.sales.filter(s => s.sold_at >= mStart).length + ' فاتورة' : 'مفيش مبيعات الشهر ده') +
      kpi('مشتريات الشهر', money(monthPurch), d.purchases.filter(p => p.bought_at >= mStart).length + ' فاتورة') +
      kpi('صافي الشهر', money(Number(thisMonth.income) - Number(thisMonth.expense)), 'إيراد ' + money(thisMonth.income) + ' − مصروف ' + money(thisMonth.expense), Number(thisMonth.income) - Number(thisMonth.expense) >= 0 ? 'good' : 'warn') +
      kpi('أصناف تحت حد الطلب', num(low.length), low.length ? 'محتاجة طلب' : 'كله تمام', low.length ? 'warn' : 'good') +
      '</div>';

    const lowTable = low.length ? table([
      { label: 'الصنف', cell: p => esc(p.name_ar) },
      { label: 'المتاح', cls: 'num', cell: p => num(p.qty_available) + ' ' + esc(p.unit || '') },
      { label: 'حد الطلب', cls: 'num', cell: p => num(p.reorder_level) },
      { label: '', cls: 't-actions', cell: p => '<button class="btn btn--ghost btn--sm" data-move="' + p.id + '">سجّل وارد</button>' }
    ], low.slice(0, 6)) : '<p class="muted small">كل الأصناف فوق حد الطلب.</p>';

    const recent = d.movements.slice(0, 6);
    v.innerHTML = kpis +
      '<div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">' +
      card('أصناف محتاجة طلب', lowTable) +
      card('آخر الحركات', recent.length ? table([
        { label: 'التاريخ', cell: m => date(m.moved_at) },
        { label: 'الصنف', cell: m => esc((m.products || {}).name_ar || '—') },
        { label: 'الحركة', cell: m => '<span class="badge badge--' + (m.direction === 'in' ? 'in' : 'out') + '">' + DIRS[m.direction] + ' ' + num(m.qty) + '</span>' },
        { label: 'السبب', cell: m => esc(m.reason || '') }
      ], recent) : '<p class="muted small">مفيش حركات لسه.</p>') +
      '</div>';
    v.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => movementForm(d.products, { product_id: b.dataset.move, direction: 'in' })));
  };

  ROUTES.products = async function (v) {
    const products = await A.store.products();
    const head = '<a class="btn btn--primary btn--sm" id="addBtn" href="javascript:void 0">' + A.icon('plus', 16) + ' صنف جديد</a>';
    const body = products.length ? table([
      { label: 'الكود', cell: p => '<span dir="ltr">' + esc(p.sku) + '</span>' },
      { label: 'الصنف', cell: p => '<b>' + esc(p.name_ar) + '</b>' + (p.name_en ? '<div class="small muted" dir="ltr">' + esc(p.name_en) + '</div>' : '') },
      { label: 'التصنيف', cell: p => '<span class="badge badge--soft">' + esc(p.category) + '</span>' },
      { label: 'العبوة', cell: p => esc(p.pack_size || '—') },
      { label: 'سعر البيع', cls: 'num', cell: p => money(p.price_sale) },
      { label: 'التكلفة', cls: 'num', cell: p => money(p.price_cost) },
      { label: 'المتاح', cls: 'num', cell: p => num(p.qty_available) + ' ' + esc(p.unit || '') },
      { label: 'ظاهر', cell: p => p.is_active ? '<span class="badge badge--in">ظاهر</span>' : '<span class="badge badge--muted">مخفي</span>' },
      { label: '', cls: 't-actions', cell: p => '<button class="btn btn--ghost btn--sm" data-edit="' + p.id + '">تعديل</button>' }
    ], products) : emptyState('box', 'مفيش أصناف لسه', 'أضف أول صنف بالاسم والسعر والتكلفة، وحدد حد الطلب عشان ننبهك قبل ما يخلص.', 'أضف أول صنف', 'add');

    v.innerHTML = card('الأصناف (' + num(products.length) + ')', body, head);
    const add = () => productForm(null);
    if ($('addBtn')) $('addBtn').addEventListener('click', add);
    v.querySelectorAll('[data-act="add"]').forEach(b => b.addEventListener('click', add));
    v.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => productForm(products.find(p => p.id === b.dataset.edit))));
  };

  function productForm(p) {
    const fields = [
      { name: 'sku', label: 'كود الصنف', required: true, hint: 'كود داخلي زي SB-001' },
      { name: 'name_ar', label: 'الاسم بالعربي', required: true },
      { name: 'name_en', label: 'الاسم بالإنجليزي', hint: 'اختياري — بيظهر في النسخة الإنجليزية' },
      { name: 'category', label: 'التصنيف', required: true, placeholder: 'كلاسيك / محشي / هدايا…' },
      { name: 'category_en', label: 'التصنيف بالإنجليزي', hint: 'اختياري' },
      { name: 'unit', label: 'الوحدة', placeholder: 'عبوة / علبة / كيس', value: 'عبوة' },
      { name: 'pack_size', label: 'حجم العبوة', placeholder: '200 جم' },
      { name: 'price_sale', label: 'سعر البيع', type: 'number', step: '0.01', value: 0 },
      { name: 'price_cost', label: 'التكلفة', type: 'number', step: '0.01', value: 0, hint: 'خاصة — مش بتظهر للزوار' },
      { name: 'reorder_level', label: 'حد الطلب', type: 'number', step: '0.01', value: 0, hint: 'لما الكمية توصل له بننبّهك' },
      { name: 'art_key', label: 'شكل الصنف', type: 'select', options: ART.map(a => ({ v: a, l: a })), value: 'classic' },
      { name: 'description_ar', label: 'وصف بالعربي', type: 'textarea', full: true },
      { name: 'description_en', label: 'وصف بالإنجليزي', type: 'textarea', full: true },
      { name: 'show_price', label: 'إظهار السعر على الموقع', type: 'checkbox', value: true },
      { name: 'is_active', label: 'ظاهر على الموقع', type: 'checkbox', value: true }
    ];
    openModal({
      title: p ? 'تعديل صنف' : 'صنف جديد',
      fields, values: p || {},
      onSubmit: async data => {
        if (p) await A.store.update('products', p.id, data);
        else await A.store.insert('products', data);
        A.toast(p ? 'تم التعديل' : 'تمت إضافة الصنف');
        go('products');
      }
    });
  }

  ROUTES.stock = async function (v) {
    const products = await A.store.products();
    const body = products.length ? table([
      { label: 'الصنف', cell: p => '<b>' + esc(p.name_ar) + '</b>' },
      { label: 'وارد', cls: 'num', cell: p => num(p.qty_in) },
      { label: 'صادر', cls: 'num', cell: p => num(p.qty_out) },
      { label: 'المتاح', cls: 'num', cell: p => '<b>' + num(p.qty_available) + '</b> ' + esc(p.unit || '') },
      { label: 'حد الطلب', cls: 'num', cell: p => num(p.reorder_level) },
      { label: 'قيمة المخزون', cls: 'num', cell: p => money(Number(p.qty_available) * Number(p.price_cost)) },
      { label: 'الحالة', cell: p => p.qty_available <= 0 ? '<span class="badge badge--out">خلص</span>' : (p.needs_reorder ? '<span class="badge badge--low">آخر كمية</span>' : '<span class="badge badge--in">متوفر</span>') },
      { label: '', cls: 't-actions', cell: p => '<button class="btn btn--ghost btn--sm" data-move="' + p.id + '">حركة</button>' }
    ], products) : emptyState('down', 'المخزون فاضي', 'أول ما تضيف أصناف وحركات، الرصيد هيتحسب هنا لوحده من الحركة نفسها.', 'أضف صنف', 'go-products');

    v.innerHTML = card('المخزون', body);
    v.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => movementForm(products, { product_id: b.dataset.move })));
    const gp = v.querySelector('[data-act="go-products"]');
    if (gp) gp.addEventListener('click', () => go('products'));
  };

  function movementForm(products, preset) {
    if (!products.length) return A.toast('أضف صنف الأول', 'err');
    const fields = [
      { name: 'product_id', label: 'الصنف', type: 'select', required: true, options: products.map(p => ({ v: p.id, l: p.name_ar })) },
      { name: 'direction', label: 'نوع الحركة', type: 'select', required: true, options: [{ v: 'in', l: 'وارد (داخل)' }, { v: 'out', l: 'صادر (خارج)' }] },
      { name: 'qty', label: 'الكمية', type: 'number', step: '0.01', min: '0.01', required: true },
      { name: 'reason', label: 'السبب', type: 'select', options: REASONS.map(r => ({ v: r, l: r })) },
      { name: 'moved_at', label: 'التاريخ', type: 'date', value: A.today() },
      { name: 'note', label: 'ملاحظة', full: true }
    ];
    openModal({
      title: 'حركة مخزون',
      intro: 'الرصيد بيتحسب من الحركات. لو الحركة صادر، الكمية بتتخصم من المتاح.',
      fields, values: preset || {},
      onSubmit: async data => {
        await A.store.insert('stock_movements', data);
        A.toast('تم تسجيل الحركة');
        go(state.route === 'stock' ? 'stock' : 'movements');
      }
    });
  }

  ROUTES.movements = async function (v) {
    const [movements, products] = await Promise.all([A.store.movements(200), A.store.products()]);
    const body = movements.length ? table([
      { label: 'التاريخ', cell: m => date(m.moved_at) },
      { label: 'الصنف', cell: m => esc((m.products || {}).name_ar || '—') },
      { label: 'الحركة', cell: m => '<span class="badge badge--' + (m.direction === 'in' ? 'in' : 'out') + '">' + DIRS[m.direction] + '</span>' },
      { label: 'الكمية', cls: 'num', cell: m => (m.direction === 'in' ? '+' : '−') + num(m.qty) },
      { label: 'السبب', cell: m => esc(m.reason || '') },
      { label: 'ملاحظة', cell: m => '<span class="muted small">' + esc(m.note || '') + '</span>' },
      { label: '', cls: 't-actions', cell: m => m.ref_type ? '<span class="badge badge--muted">' + (m.ref_type === 'sale' ? 'فاتورة بيع' : m.ref_type === 'purchase' ? 'فاتورة شراء' : 'مرتبط') + '</span>' : '<button class="btn btn--icon" data-del="' + m.id + '" aria-label="حذف">' + A.icon('x', 16) + '</button>' }
    ], movements) : emptyState('swap', 'مفيش حركات', 'سجّل الوارد والصادر هنا، أو من فاتورة بيع/شراء وهي بتتسجل لوحدها.', 'سجّل حركة', 'add');

    v.innerHTML = card('حركة المخزون', body,
      '<button class="btn btn--primary btn--sm" id="addBtn">' + A.icon('plus', 16) + ' حركة جديدة</button>');
    $('addBtn').addEventListener('click', () => movementForm(products));
    v.querySelectorAll('[data-act="add"]').forEach(b => b.addEventListener('click', () => movementForm(products)));
    v.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => confirmDelete('تحذف الحركة دي؟ الرصيد هيتعدل بعدها.', async () => {
      await A.store.remove('stock_movements', b.dataset.del); A.toast('اتحذفت'); go('movements');
    })));
  };

  /* ---------- فواتير (بيع/شراء) ---------- */
  function invoiceForm(kind, products) {
    if (!products.length) return A.toast('أضف أصناف الأول', 'err');
    const isSale = kind === 'sale';
    const rowsHTML = () => '<div class="line-row"><select class="line-prod">' +
      '<option value="">اختار صنف…</option>' + products.map(p => '<option value="' + p.id + '" data-price="' + (isSale ? p.price_sale : p.price_cost) + '">' + esc(p.name_ar) + '</option>').join('') +
      '</select><input class="line-qty" type="number" min="0" step="1" placeholder="كمية"><input class="line-price" type="number" min="0" step="0.01" placeholder="السعر"><button type="button" class="btn--icon line-del" aria-label="حذف السطر">' + A.icon('x', 16) + '</button></div>';

    openModal({
      title: isSale ? 'فاتورة بيع' : 'فاتورة شراء',
      submit: 'حفظ الفاتورة',
      body: '<div class="form-grid">' +
        '<div class="field"><label>' + (isSale ? 'العميل' : 'المورد') + '</label><input type="text" name="party"></div>' +
        '<div class="field"><label>التاريخ</label><input type="date" name="inv_date" value="' + A.today() + '"></div>' +
        '<div class="field"><label>المدفوع</label><input type="number" name="paid" step="0.01" value="0"></div>' +
        '<div class="field"><label>ملاحظة</label><input type="text" name="note"></div>' +
        '<div class="field field--full"><label>الأصناف</label><div class="lines" id="lines">' + rowsHTML() + '</div>' +
        '<button type="button" class="btn btn--ghost btn--sm" id="addLine" style="margin-top:8px">' + A.icon('plus', 15) + ' سطر</button></div>' +
        '<div class="field--full form-total"><span>الإجمالي</span><span id="invTotal">0 ج.م</span></div>' +
        '</div>',
      onReady: form => {
        const lines = form.querySelector('#lines');
        const totalEl = form.querySelector('#invTotal');
        const recalc = () => {
          let t = 0;
          lines.querySelectorAll('.line-row').forEach(r => {
            t += Number(r.querySelector('.line-qty').value || 0) * Number(r.querySelector('.line-price').value || 0);
          });
          totalEl.textContent = A.money(t);
        };
        form.querySelector('#addLine').addEventListener('click', () => { lines.insertAdjacentHTML('beforeend', rowsHTML()); wire(); recalc(); });
        function wire() {
          lines.querySelectorAll('.line-row').forEach(r => {
            r.querySelector('.line-prod').onchange = e => {
              const opt = e.target.selectedOptions[0];
              if (opt && opt.dataset.price && !r.querySelector('.line-price').value) {
                r.querySelector('.line-price').value = opt.dataset.price;
              }
              recalc();
            };
            r.querySelector('.line-qty').oninput = recalc;
            r.querySelector('.line-price').oninput = recalc;
            r.querySelector('.line-del').onclick = () => { if (lines.children.length > 1) r.remove(); recalc(); };
          });
        }
        wire();
      },
      collect: form => {
        const items = [];
        form.querySelectorAll('.line-row').forEach(r => {
          const pid = r.querySelector('.line-prod').value;
          const qty = Number(r.querySelector('.line-qty').value || 0);
          const price = Number(r.querySelector('.line-price').value || 0);
          if (pid && qty > 0) items.push({ product_id: pid, qty, price });
        });
        return {
          party: form.querySelector('[name=party]').value,
          inv_date: form.querySelector('[name=inv_date]').value,
          paid: Number(form.querySelector('[name=paid]').value || 0),
          note: form.querySelector('[name=note]').value,
          items
        };
      },
      onSubmit: async data => {
        if (!data.items.length) throw new Error('أضف صنف واحد على الأقل');
        const total = data.items.reduce((s, i) => s + i.qty * i.price, 0);
        if (isSale) {
          const [sale] = await A.store.insert('sales', {
            invoice_no: 'INV-' + Date.now().toString().slice(-6), customer: data.party || null,
            total, paid: data.paid, sold_at: data.inv_date, note: data.note || null
          });
          for (const it of data.items) {
            await A.store.insert('sale_items', { sale_id: sale.id, product_id: it.product_id, qty: it.qty, unit_price: it.price });
          }
          A.toast('تم حفظ فاتورة البيع');
        } else {
          const [pur] = await A.store.insert('purchases', {
            supplier: data.party || null, total, paid: data.paid, bought_at: data.inv_date, note: data.note || null
          });
          for (const it of data.items) {
            await A.store.insert('purchase_items', { purchase_id: pur.id, product_id: it.product_id, qty: it.qty, unit_cost: it.price });
          }
          A.toast('تم حفظ فاتورة الشراء');
        }
        go(isSale ? 'sales' : 'purchases');
      }
    });
  }

  ROUTES.sales = async function (v) {
    const [sales, products] = await Promise.all([A.store.sales(100), A.store.products()]);
    const body = sales.length ? table([
      { label: 'الفاتورة', cell: s => '<span dir="ltr">' + esc(s.invoice_no || '—') + '</span>' },
      { label: 'التاريخ', cell: s => date(s.sold_at) },
      { label: 'العميل', cell: s => esc(s.customer || 'عميل نقدي') },
      { label: 'الإجمالي', cls: 'num', cell: s => money(s.total) },
      { label: 'المدفوع', cls: 'num', cell: s => money(s.paid) },
      { label: 'الباقي', cls: 'num', cell: s => Number(s.total) - Number(s.paid) > 0 ? '<span class="badge badge--low">' + money(Number(s.total) - Number(s.paid)) + '</span>' : '<span class="badge badge--in">مسددة</span>' },
      { label: '', cls: 't-actions', cell: s => '<button class="btn btn--icon" data-del="' + s.id + '" aria-label="حذف">' + A.icon('x', 16) + '</button>' }
    ], sales) : emptyState('receipt', 'مفيش مبيعات مسجلة', 'كل فاتورة بيع بتخصم من المخزون وبتتسجل في الحسابات لوحدها.', 'فاتورة بيع', 'add');

    v.innerHTML = card('المبيعات', body, '<button class="btn btn--primary btn--sm" id="addBtn">' + A.icon('plus', 16) + ' فاتورة بيع</button>');
    $('addBtn').addEventListener('click', () => invoiceForm('sale', products));
    v.querySelectorAll('[data-act="add"]').forEach(b => b.addEventListener('click', () => invoiceForm('sale', products)));
    v.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => confirmDelete('تحذف الفاتورة؟ المخزون والحسابات هيتعدلوا.', async () => {
      await A.store.remove('sales', b.dataset.del); A.toast('اتحذفت'); go('sales');
    })));
  };

  ROUTES.purchases = async function (v) {
    const [purchases, products] = await Promise.all([A.store.purchases(100), A.store.products()]);
    const body = purchases.length ? table([
      { label: 'المورد', cell: p => esc(p.supplier || '—') },
      { label: 'التاريخ', cell: p => date(p.bought_at) },
      { label: 'الإجمالي', cls: 'num', cell: p => money(p.total) },
      { label: 'المدفوع', cls: 'num', cell: p => money(p.paid) },
      { label: 'الباقي', cls: 'num', cell: p => Number(p.total) - Number(p.paid) > 0 ? '<span class="badge badge--low">' + money(Number(p.total) - Number(p.paid)) + '</span>' : '<span class="badge badge--in">مسددة</span>' },
      { label: '', cls: 't-actions', cell: p => '<button class="btn btn--icon" data-del="' + p.id + '" aria-label="حذف">' + A.icon('x', 16) + '</button>' }
    ], purchases) : emptyState('truck', 'مفيش مشتريات', 'سجّل اللي بتشتريه من الموردين، والمخزون هيزيد لوحده.', 'فاتورة شراء', 'add');

    v.innerHTML = card('المشتريات', body, '<button class="btn btn--primary btn--sm" id="addBtn">' + A.icon('plus', 16) + ' فاتورة شراء</button>');
    $('addBtn').addEventListener('click', () => invoiceForm('purchase', products));
    v.querySelectorAll('[data-act="add"]').forEach(b => b.addEventListener('click', () => invoiceForm('purchase', products)));
    v.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => confirmDelete('تحذف فاتورة الشراء؟', async () => {
      await A.store.remove('purchases', b.dataset.del); A.toast('اتحذفت'); go('purchases');
    })));
  };

  ROUTES.accounts = async function (v) {
    const [balances, ledger, pl, accounts] = await Promise.all([A.store.balances(), A.store.ledger(60), A.store.monthlyPL(), A.store.accounts()]);
    const cash = (balances.find(b => b.code === '1001') || {}).balance || 0;
    const income = balances.filter(b => b.kind === 'income').reduce((s, b) => s + Number(b.balance), 0);
    const expense = balances.filter(b => b.kind === 'expense').reduce((s, b) => s + Number(b.balance), 0);

    const kpis = '<div class="kpis">' +
      kpi('الخزينة', money(cash), 'النقدية المتاحة') +
      kpi('إجمالي الإيرادات', money(income), '', 'good') +
      kpi('إجمالي المصروفات', money(expense), '', 'warn') +
      kpi('الصافي', money(income - expense), '', income - expense >= 0 ? 'good' : 'warn') +
      '</div>';

    const balTable = table([
      { label: 'الكود', cell: b => '<span dir="ltr">' + esc(b.code) + '</span>' },
      { label: 'الحساب', cell: b => esc(b.name_ar) },
      { label: 'النوع', cell: b => '<span class="badge badge--muted">' + KINDS[b.kind] + '</span>' },
      { label: 'مدين', cls: 'num', cell: b => money(b.debit) },
      { label: 'دائن', cls: 'num', cell: b => money(b.credit) },
      { label: 'الرصيد', cls: 'num', cell: b => '<b>' + money(b.balance) + '</b>' }
    ], balances);

    const plTable = pl.length ? table([
      { label: 'الشهر', cell: r => date(r.month) },
      { label: 'إيراد', cls: 'num', cell: r => money(r.income) },
      { label: 'مصروف', cls: 'num', cell: r => money(r.expense) },
      { label: 'الصافي', cls: 'num', cell: r => '<b>' + money(Number(r.income) - Number(r.expense)) + '</b>' }
    ], pl) : '<p class="muted small">مفيش قيود لسه.</p>';

    const ledgerTable = ledger.length ? table([
      { label: 'التاريخ', cell: l => date(l.entry_date) },
      { label: 'الحساب', cell: l => esc((l.accounts || {}).name_ar || '—') },
      { label: 'البيان', cell: l => esc(l.description || '') },
      { label: 'مدين', cls: 'num', cell: l => Number(l.debit) ? money(l.debit) : '—' },
      { label: 'دائن', cls: 'num', cell: l => Number(l.credit) ? money(l.credit) : '—' },
      { label: '', cls: 't-actions', cell: l => l.ref_type === 'manual' ? '<button class="btn btn--icon" data-del="' + l.id + '">' + A.icon('x', 16) + '</button>' : '<span class="badge badge--muted">' + (l.ref_type === 'sale' ? 'بيع' : l.ref_type === 'purchase' ? 'شراء' : l.ref_type === 'payroll' ? 'راتب' : 'افتتاحي') + '</span>' }
    ], ledger) : emptyState('calc', 'مفيش قيود', 'القيود بتتولد لوحدها من المبيعات والمشتريات والرواتب، وتقدر تضيف قيد يدوي لأي مصروف.');

    v.innerHTML = kpis +
      '<div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(340px,1fr))">' +
      card('دليل الحسابات', balTable) +
      card('الأرباح شهريًا', plTable) +
      '</div>' +
      card('القيود', ledgerTable, '<button class="btn btn--primary btn--sm" id="manualBtn">' + A.icon('plus', 16) + ' قيد يدوي</button>');

    $('manualBtn').addEventListener('click', () => {
      openModal({
        title: 'قيد يدوي',
        fields: [
          { name: 'entry_date', label: 'التاريخ', type: 'date', value: A.today() },
          { name: 'account_id', label: 'الحساب', type: 'select', required: true, options: accounts.map(a => ({ v: a.id, l: a.code + ' — ' + a.name_ar })) },
          { name: 'side', label: 'النوع', type: 'select', options: [{ v: 'debit', l: 'مدين (مصروف / أصل)' }, { v: 'credit', l: 'دائن (إيراد / التزام)' }] },
          { name: 'amount', label: 'المبلغ', type: 'number', step: '0.01', required: true },
          { name: 'description', label: 'البيان', full: true }
        ],
        onSubmit: async d => {
          await A.store.insert('ledger_entries', {
            entry_date: d.entry_date, account_id: d.account_id,
            debit: d.side === 'debit' ? d.amount : 0, credit: d.side === 'credit' ? d.amount : 0,
            description: d.description, ref_type: 'manual'
          });
          A.toast('تم تسجيل القيد'); go('accounts');
        }
      });
    });
    v.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => confirmDelete('تحذف القيد؟', async () => {
      await A.store.remove('ledger_entries', b.dataset.del); A.toast('اتحذف'); go('accounts');
    })));
  };

  ROUTES.hr = async function (v) {
    const [employees, payroll] = await Promise.all([A.store.employees(), A.store.payroll()]);
    const empTable = employees.length ? table([
      { label: 'الاسم', cell: e => '<b>' + esc(e.name) + '</b>' },
      { label: 'الوظيفة', cell: e => esc(e.role || '—') },
      { label: 'التليفون', cell: e => '<span dir="ltr">' + esc(e.phone || '—') + '</span>' },
      { label: 'المرتب', cls: 'num', cell: e => money(e.salary) },
      { label: 'تاريخ التعيين', cell: e => date(e.hire_date) },
      { label: 'الحالة', cell: e => '<span class="badge badge--' + (e.status === 'active' ? 'in' : 'muted') + '">' + STATUS[e.status] + '</span>' },
      { label: '', cls: 't-actions', cell: e => '<button class="btn btn--ghost btn--sm" data-edit="' + e.id + '">تعديل</button>' }
    ], employees) : emptyState('users', 'مفيش موظفين', 'أضف فريقك ومرتباتهم، والرواتب هتتسجل في الحسابات لوحدها.', 'أضف موظف', 'addEmp');

    const payTable = payroll.length ? table([
      { label: 'الموظف', cell: p => esc((p.employees || {}).name || '—') },
      { label: 'الشهر', cell: p => date(p.period) },
      { label: 'الأساسي', cls: 'num', cell: p => money(p.base) },
      { label: 'إضافي', cls: 'num', cell: p => money(p.bonus) },
      { label: 'خصم', cls: 'num', cell: p => money(p.deduction) },
      { label: 'الصافي', cls: 'num', cell: p => '<b>' + money(p.net) + '</b>' },
      { label: 'الحالة', cell: p => p.paid_at ? '<span class="badge badge--in">مدفوع</span>' : '<span class="badge badge--low">مستحق</span>' }
    ], payroll) : emptyState('calc', 'مفيش مرتبات مسجلة', 'سجّل مرتب كل شهر، وهيتحول لقيد مصروف في الحسابات.');

    v.innerHTML = card('الفريق (' + num(employees.length) + ')', empTable,
      '<button class="btn btn--primary btn--sm" id="addEmp">' + A.icon('plus', 16) + ' موظف</button>') +
      card('المرتبات', payTable, '<button class="btn btn--primary btn--sm" id="addPay"' + (employees.length ? '' : ' disabled') + '>' + A.icon('plus', 16) + ' مرتب شهر</button>');

    const empForm = e => openModal({
      title: e ? 'تعديل موظف' : 'موظف جديد',
      fields: [
        { name: 'name', label: 'الاسم', required: true },
        { name: 'role', label: 'الوظيفة' },
        { name: 'phone', label: 'التليفون' },
        { name: 'salary', label: 'المرتب', type: 'number', step: '0.01', value: 0 },
        { name: 'hire_date', label: 'تاريخ التعيين', type: 'date', value: A.today() },
        { name: 'status', label: 'الحالة', type: 'select', options: Object.keys(STATUS).map(k => ({ v: k, l: STATUS[k] })) },
        { name: 'note', label: 'ملاحظات', type: 'textarea', full: true }
      ],
      values: e || {},
      onSubmit: async d => {
        if (e) await A.store.update('employees', e.id, d); else await A.store.insert('employees', d);
        A.toast('تم الحفظ'); go('hr');
      }
    });
    $('addEmp').addEventListener('click', () => empForm(null));
    v.querySelectorAll('[data-act="addEmp"]').forEach(b => b.addEventListener('click', () => empForm(null)));
    v.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => empForm(employees.find(e => e.id === b.dataset.edit))));

    const payBtn = $('addPay');
    if (payBtn && employees.length) payBtn.addEventListener('click', () => openModal({
      title: 'مرتب شهر',
      fields: [
        { name: 'employee_id', label: 'الموظف', type: 'select', required: true, options: employees.map(e => ({ v: e.id, l: e.name })) },
        { name: 'period', label: 'الشهر', type: 'date', value: A.today().slice(0, 8) + '01' },
        { name: 'base', label: 'الأساسي', type: 'number', step: '0.01', value: employees[0].salary },
        { name: 'bonus', label: 'إضافي', type: 'number', step: '0.01', value: 0 },
        { name: 'deduction', label: 'خصم', type: 'number', step: '0.01', value: 0 },
        { name: 'paid_at', label: 'تاريخ الدفع', type: 'date', hint: 'سيبه فاضي لو لسه متدفعش' }
      ],
      onSubmit: async d => {
        await A.store.insert('payroll', {
          employee_id: d.employee_id, period: d.period, base: d.base || 0,
          bonus: d.bonus || 0, deduction: d.deduction || 0, paid_at: d.paid_at || null
        });
        A.toast('تم تسجيل المرتب'); go('hr');
      }
    }));
  };

  /* ---------------- بدء التشغيل ---------------- */
  async function boot() {
    if (A.store.isDemo) return renderConnect();
    const s = A.auth.session();
    if (!s || !s.user) return renderLogin();
    let isAdmin = false;
    try { isAdmin = await A.auth.isAdmin(); } catch (e) { /* شبكة */ }
    if (!isAdmin) return renderNotAdmin(s.user);
    state.user = s.user;
    renderShell();
    go((location.hash || '').replace('#/', '') || 'dashboard');
  }
  window.addEventListener('hashchange', () => {
    const r = (location.hash || '').replace('#/', '');
    if (state.user && r && r !== state.route) go(r);
  });
  boot();
})();
