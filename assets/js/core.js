/* ============================================================
   سمايل بيبي — الطبقة المشتركة (إعدادات، اتصال، أدوات واجهة)
   ============================================================ */
(function () {
  'use strict';

  const cfg = window.SB_CONFIG || {};
  const qs = new URLSearchParams(location.search);
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const base = (((isLocal && qs.get('sb')) || cfg.url || '') + '').replace(/\/+$/, '');
  const key = (isLocal && qs.get('sbk')) || cfg.anonKey || '';
  const MODE = base && key ? 'live' : 'demo';
  const SESSION_KEY = 'sb_session_v1';

  /* ---------------- أدوات عامة ---------------- */
  const moneyFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const money = n => { const v = Number(n || 0); return (v < 0 ? '\u200E-' + moneyFmt.format(Math.abs(v)) : moneyFmt.format(v)) + ' ج.م'; };
  const num = n => moneyFmt.format(Number(n || 0));
  const date = d => d ? new Date(d + (String(d).length === 10 ? 'T00:00:00' : '')).toLocaleDateString('ar-EG-u-nu-latn', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const today = () => new Date().toISOString().slice(0, 10);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (tag, attrs, html) => {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    if (html != null) n.innerHTML = html;
    return n;
  };

  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3.3 8.3L12 13l8.7-4.7M12 13v9"/>',
    swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',
    truck: '<path d="M3 7h10v9H3zM13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.5a3 3 0 010 5.6M17.5 20c0-2.4-.9-4.2-2.4-5.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-3.5-3.5"/>',
    logout: '<path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    wa: '<path d="M12 3a9 9 0 00-7.7 13.6L3 21l4.5-1.2A9 9 0 1012 3z"/><path d="M8.6 8.4c0 3.3 3.7 7 7 7 .8 0 1.5-.7 1.5-1.5l-1.9-1-1.2 1.2c-1.4-.6-2.6-1.8-3.2-3.2l1.2-1.2-1-1.9c-.8 0-1.4.7-1.4 1.6z"/>',
    check: '<path d="M5 13l4 4L19 7"/>',
    alert: '<path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4M12 17h.01"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>'
  };
  function icon(name, size) {
    const s = size || 20;
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  let toastTimer = null;
  function toast(msg, kind) {
    let box = document.getElementById('toast');
    if (!box) { box = el('div', { id: 'toast', class: 'toast' }); document.body.appendChild(box); }
    box.className = 'toast toast--' + (kind || 'ok') + ' is-on';
    box.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('is-on'), 3200);
  }

  /* ---------------- جلسة الدخول ---------------- */
  const LS = (function () {
    try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return localStorage; }
    catch (e) { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
  })();
  function readSession() {
    try { return JSON.parse(LS.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function writeSession(s) {
    if (s) LS.setItem(SESSION_KEY, JSON.stringify(s));
    else LS.removeItem(SESSION_KEY);
  }

  async function rawApi(path, opts) {
    opts = opts || {};
    const headers = Object.assign({
      'apikey': key,
      'Content-Type': 'application/json'
    }, opts.headers || {});
    const s = readSession();
    if (opts.auth !== false && s && s.access_token) headers['Authorization'] = 'Bearer ' + s.access_token;
    if (opts.prefer) headers['Prefer'] = opts.prefer;
    const res = await fetch(base + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      const err = new Error((data && (data.message || data.error_description || data.msg)) || ('HTTP ' + res.status));
      err.status = res.status; err.data = data;
      throw err;
    }
    return data;
  }

  async function api(path, opts) {
    try {
      return await rawApi(path, opts);
    } catch (e) {
      if (e.status === 401 && readSession()) {
        const ok = await refresh();
        if (ok) return await rawApi(path, opts);
      }
      throw e;
    }
  }

  async function refresh() {
    const s = readSession();
    if (!s || !s.refresh_token) return false;
    try {
      const r = await fetch(base + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: { 'apikey': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: s.refresh_token })
      });
      if (!r.ok) { writeSession(null); return false; }
      const d = await r.json();
      writeSession({ access_token: d.access_token, refresh_token: d.refresh_token || s.refresh_token, user: d.user || s.user });
      return true;
    } catch (e) { return false; }
  }

  const auth = {
    session: readSession,
    async signIn(email, password) {
      const d = await fetch(base + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { 'apikey': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      }).then(async r => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error_description || j.msg || j.message || 'بيانات الدخول مش صح');
        return j;
      });
      writeSession({ access_token: d.access_token, refresh_token: d.refresh_token, user: d.user });
      return d.user;
    },
    async signUp(email, password) {
      const r = await fetch(base + '/auth/v1/signup', {
        method: 'POST',
        headers: { 'apikey': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.msg || j.message || j.error_description || 'مش قادر أعمل الحساب');
      if (j.access_token) writeSession({ access_token: j.access_token, refresh_token: j.refresh_token, user: j.user });
      return j;
    },
    signOut() { writeSession(null); },
    async isAdmin() {
      const s = readSession();
      if (!s || !s.user) return false;
      const rows = await api('/rest/v1/app_admins?select=uid&uid=eq.' + encodeURIComponent(s.user.id));
      return Array.isArray(rows) && rows.length > 0;
    }
  };

  /* ---------------- قراءة البيانات ---------------- */
  const demo = () => window.DEMO || { products: [], movements: [], sales: [], sale_items: [], purchases: [], purchase_items: [], accounts: [], ledger: [], employees: [], payroll: [] };
  const clone = o => JSON.parse(JSON.stringify(o));

  function demoProducts() {
    const d = demo();
    return d.products.map(p => {
      let qin = 0, qout = 0;
      d.movements.filter(m => m.product_id === p.id).forEach(m => m.direction === 'in' ? qin += Number(m.qty) : qout += Number(m.qty));
      const q = qin - qout;
      return Object.assign({}, p, { qty_in: qin, qty_out: qout, qty_available: q, needs_reorder: q <= p.reorder_level });
    }).sort((a, b) => a.sort_order - b.sort_order);
  }

  const store = {
    mode: MODE,
    isDemo: MODE === 'demo',

    async catalog() {
      if (MODE === 'live') return api('/rest/v1/public_catalog?select=*&order=sort_order.asc');
      return demoProducts().filter(p => p.is_active).map(p => ({
        id: p.id, name_ar: p.name_ar, category: p.category, description_ar: p.description_ar,
        unit: p.unit, pack_size: p.pack_size, art_key: p.art_key, sort_order: p.sort_order,
        price: p.show_price ? p.price_sale : null,
        qty_available: Math.max(p.qty_available, 0),
        stock_state: p.qty_available <= 0 ? 'out' : (p.qty_available <= p.reorder_level ? 'low' : 'in')
      }));
    },

    async products() {
      if (MODE === 'live') return api('/rest/v1/v_products_stock?select=*&order=sort_order.asc');
      return demoProducts();
    },

    async movements(limit) {
      if (MODE === 'live') return api('/rest/v1/stock_movements?select=*,products(name_ar,unit)&order=moved_at.desc,created_at.desc&limit=' + (limit || 200));
      const d = demo(), byId = {};
      d.products.forEach(p => byId[p.id] = p);
      return clone(d.movements).sort((a, b) => b.moved_at.localeCompare(a.moved_at)).slice(0, limit || 200)
        .map(m => Object.assign(m, { products: { name_ar: (byId[m.product_id] || {}).name_ar, unit: (byId[m.product_id] || {}).unit } }));
    },

    async sales(limit) {
      if (MODE === 'live') return api('/rest/v1/sales?select=*&order=sold_at.desc,created_at.desc&limit=' + (limit || 100));
      const d = demo();
      return clone(d.sales).sort((a, b) => b.sold_at.localeCompare(a.sold_at)).slice(0, limit || 100)
        .map(s => Object.assign(s, { sale_items: d.sale_items.filter(i => i.sale_id === s.id) }));
    },

    async purchases(limit) {
      if (MODE === 'live') return api('/rest/v1/purchases?select=*&order=bought_at.desc,created_at.desc&limit=' + (limit || 100));
      const d = demo();
      return clone(d.purchases).sort((a, b) => b.bought_at.localeCompare(a.bought_at)).slice(0, limit || 100)
        .map(s => Object.assign(s, { purchase_items: d.purchase_items.filter(i => i.purchase_id === s.id) }));
    },

    async accounts() {
      if (MODE === 'live') return api('/rest/v1/accounts?select=*&order=code.asc');
      return clone(demo().accounts).sort((a, b) => a.code.localeCompare(b.code));
    },

    async balances() {
      if (MODE === 'live') return api('/rest/v1/v_account_balances?select=*&order=code.asc');
      const d = demo();
      return clone(d.accounts).sort((a, b) => a.code.localeCompare(b.code)).map(a => {
        const rows = d.ledger.filter(l => l.account_id === a.id);
        const debit = rows.reduce((s, r) => s + Number(r.debit || 0), 0);
        const credit = rows.reduce((s, r) => s + Number(r.credit || 0), 0);
        const balance = (a.kind === 'asset' || a.kind === 'expense') ? debit - credit : credit - debit;
        return Object.assign({}, a, { debit, credit, balance });
      });
    },

    async ledger(limit) {
      if (MODE === 'live') return api('/rest/v1/ledger_entries?select=*,accounts(code,name_ar)&order=entry_date.desc,created_at.desc&limit=' + (limit || 200));
      const d = demo(), byId = {};
      d.accounts.forEach(a => byId[a.id] = a);
      return clone(d.ledger).sort((a, b) => b.entry_date.localeCompare(a.entry_date)).slice(0, limit || 200)
        .map(l => Object.assign(l, { accounts: { code: (byId[l.account_id] || {}).code, name_ar: (byId[l.account_id] || {}).name_ar } }));
    },

    async monthlyPL() {
      if (MODE === 'live') return api('/rest/v1/v_monthly_pl?select=*&order=month.desc');
      const d = demo(), byId = {};
      d.accounts.forEach(a => byId[a.id] = a);
      const map = {};
      d.ledger.forEach(l => {
        const a = byId[l.account_id]; if (!a) return;
        const m = l.entry_date.slice(0, 7);
        map[m] = map[m] || { month: m + '-01', income: 0, expense: 0 };
        if (a.kind === 'income') map[m].income += Number(l.credit) - Number(l.debit);
        if (a.kind === 'expense') map[m].expense += Number(l.debit) - Number(l.credit);
      });
      return Object.values(map).sort((a, b) => b.month.localeCompare(a.month));
    },

    async employees() {
      if (MODE === 'live') return api('/rest/v1/employees?select=*&order=name.asc');
      return clone(demo().employees);
    },

    async payroll() {
      if (MODE === 'live') return api('/rest/v1/payroll?select=*,employees(name)&order=period.desc&limit=200');
      const d = demo(), byId = {};
      d.employees.forEach(e => byId[e.id] = e);
      return clone(d.payroll).sort((a, b) => b.period.localeCompare(a.period))
        .map(p => Object.assign(p, { employees: { name: (byId[p.employee_id] || {}).name }, net: Number(p.base) + Number(p.bonus) - Number(p.deduction) }));
    },

    /* الكتابة */
    async insert(table, row) {
      if (MODE === 'live') return api('/rest/v1/' + table, { method: 'POST', body: row, prefer: 'return=representation' });
      const d = demo();
      const list = d[table] || (d[table] = []);
      const rec = Object.assign({ id: 'x' + Math.random().toString(36).slice(2, 9) }, row);
      list.push(rec);
      return [rec];
    },

    async update(table, id, patch) {
      if (MODE === 'live') return api('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: patch, prefer: 'return=representation' });
      const list = demo()[table] || [];
      const rec = list.find(r => r.id === id);
      if (rec) Object.assign(rec, patch);
      return [rec];
    },

    async remove(table, id) {
      if (MODE === 'live') return api('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
      const d = demo();
      d[table] = (d[table] || []).filter(r => r.id !== id);
      return null;
    },

    async items(table, foreignKey, id) {
      if (MODE === 'live') return api('/rest/v1/' + table + '?select=*,products(name_ar,unit)&' + foreignKey + '=eq.' + encodeURIComponent(id));
      const d = demo(), byId = {};
      d.products.forEach(p => byId[p.id] = p);
      return clone(d[table] || []).filter(i => i[foreignKey] === id)
        .map(i => Object.assign(i, { products: { name_ar: (byId[i.product_id] || {}).name_ar, unit: (byId[i.product_id] || {}).unit } }));
    }
  };

  window.App = Object.assign(window.App || {}, {
    MODE, base, config: cfg, site: window.SITE_CONFIG || {},
    money, num, date, today, esc, el, icon, toast, auth, store
  });
})();
