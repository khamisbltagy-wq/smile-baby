/* ============================================================
   الترجمة — عربي / إنجليزي
   ============================================================ */
(function () {
  'use strict';
  const DICT = {
    ar: {
      'meta.title': 'سمايل بيبي — مارشميلو',
      'meta.desc': 'سمايل بيبي، مارشميلو بنكهات وأشكال مختلفة. شوف الأصناف والكميات المتاحة واطلب على واتساب.',
      'brand.name': 'سمايل بيبي',
      'brand.tag': 'مارشميلو',
      'nav.products': 'الأصناف',
      'nav.why': 'ليه إحنا',
      'nav.order': 'الطلب',
      'nav.contact': 'تواصل',
      'cta.order': 'اطلب على واتساب',
      'cta.browse': 'شوف الأصناف',
      'hero.eyebrow': 'مارشميلو بيتعمل بعناية',
      'hero.title': 'مارشميلو طري، وكل قطعة بسمة',
      'hero.sub': 'سمايل بيبي بتعمل مارشميلو بنكهات وأشكال مختلفة. الأصناف والكميات المتاحة بتتحدّث على الموقع أول ما تتغير، عشان اللي تشوفه هو اللي موجود.',
      'hero.fact1.b': 'كميات حقيقية',
      'hero.fact1.s': 'بتتحدّث مع كل حركة مخزون',
      'hero.fact2.b': 'طلب مباشر',
      'hero.fact2.s': 'من غير سلة ولا تسجيل',
      'hero.fact3.b': 'تغليف هدايا',
      'hero.fact3.s': 'قولنا إنها هدية وإحنا نغلّفها',
      'products.eyebrow': 'القائمة',
      'products.title': 'أصنافنا',
      'products.sub': 'كل صنف مكتوب جنبه الكمية المتاحة منه دلوقتي.',
      'products.all': 'كل الأصناف',
      'products.search': 'دوّر على صنف…',
      'products.count': 'صنف',
      'products.empty.eyebrow': 'قريبًا',
      'products.empty.secondary': 'إزاي تطلب',
      'products.empty.title': 'القائمة بتتجهز',
      'products.empty.sub': 'بنضيف الأصناف والكميات هنا أول ما تكون جاهزة. عايز تعرف المتاح دلوقتي؟ كلّمنا.',
      'products.empty.cta': 'كلّمنا على واتساب',
      'products.noresults': 'مفيش نتايج للكلمة دي. جرّب كلمة تانية.',
      'why.eyebrow': 'ليه سمايل بيبي',
      'why.title': 'حاجات صغيرة بتفرق',
      'why.1.t': 'الكمية اللي شايفها هي اللي موجودة',
      'why.1.s': 'الرقم جنب كل صنف بيتحسب من حركة المخزون نفسها، مش مكتوب بإيد.',
      'why.2.t': 'الطلب في خطوتين',
      'why.2.s': 'تختار الصنف وتكلّمنا على واتساب. مفيش حسابات ولا سلال.',
      'why.3.t': 'جاهز للهدية',
      'why.3.s': 'بنغلّف طلبات الهدايا، وبتوصل بشكل يليق.',
      'how.eyebrow': 'إزاي تطلب',
      'how.title': 'تلات خطوات',
      'how.1.t': 'شوف الأصناف',
      'how.1.s': 'اتفرج على القائمة والكميات المتاحة.',
      'how.2.t': 'ابعتلنا',
      'how.2.s': 'دوس «اطلب على واتساب» وقولنا عايز إيه والكمية.',
      'how.3.t': 'استلم',
      'how.3.s': 'بنجهز الطلب ونأكدلك التفاصيل والتوصيل.',
      'contact.title': 'عايز تطلب أو تسأل؟',
      'contact.sub': 'إحنا على واتساب طول اليوم. ابعتلنا وإحنا نرد عليك.',
      'contact.whatsapp': 'افتح واتساب',
      'contact.phone': 'اتصل بينا',
      'footer.links': 'الموقع',
      'footer.contact': 'تواصل',
      'footer.admin': 'لوحة الإدارة',
      'footer.rights': 'كل الحقوق محفوظة',
      'footer.note': 'مارشميلو بأشكال ونكهات مختلفة، بيتعمل بعناية.',
      'sync.updated': 'آخر تحديث',
      'sync.demo': 'الموقع مش متصل بقاعدة البيانات',
      'stock.in': 'متاح',
      'stock.low': 'آخر كمية',
      'stock.out': 'خلص من المخزون',
      'price.ask': 'اسأل عن السعر',
      'order.short': 'اطلب',
      'order.unavailable': 'مش متاح دلوقتي',
      'demo.banner': 'النسخة دي لسه مش موصولة بقاعدة البيانات — القائمة هتفضل فاضية لحد ما تربط المشروع.',
      'lang.switch': 'English'
    },
    en: {
      'meta.title': 'Smile Baby — Marshmallow',
      'meta.desc': 'Smile Baby makes marshmallow in a range of flavours and shapes. See what is in stock and order on WhatsApp.',
      'brand.name': 'Smile Baby',
      'brand.tag': 'Marshmallow',
      'nav.products': 'Products',
      'nav.why': 'Why us',
      'nav.order': 'Order',
      'nav.contact': 'Contact',
      'cta.order': 'Order on WhatsApp',
      'cta.browse': 'See the range',
      'hero.eyebrow': 'Marshmallow, made carefully',
      'hero.title': 'Soft marshmallow, a little joy in every piece',
      'hero.sub': 'Smile Baby makes marshmallow in a range of flavours and shapes. What we have, and how much of it, updates here the moment it changes, so what you see is what is on the shelf.',
      'hero.fact1.b': 'Real stock counts',
      'hero.fact1.s': 'Updated with every movement',
      'hero.fact2.b': 'Order in a minute',
      'hero.fact2.s': 'No cart, no account',
      'hero.fact3.b': 'Gift packing',
      'hero.fact3.s': 'Say it is a gift and we will wrap it',
      'products.eyebrow': 'The range',
      'products.title': 'Our marshmallow',
      'products.sub': 'Every item shows how much of it is available right now.',
      'products.all': 'Everything',
      'products.search': 'Search the range…',
      'products.count': 'items',
      'products.empty.eyebrow': 'Coming soon',
      'products.empty.secondary': 'How to order',
      'products.empty.title': 'The range is being prepared',
      'products.empty.sub': 'Products and quantities will appear here as soon as they are ready. Want to know what we have today? Message us.',
      'products.empty.cta': 'Message us on WhatsApp',
      'products.noresults': 'Nothing matches that. Try another word.',
      'why.eyebrow': 'Why Smile Baby',
      'why.title': 'The small things we care about',
      'why.1.t': 'The count you see is the count we have',
      'why.1.s': 'Each number is calculated from the stock movements themselves, never typed in by hand.',
      'why.2.t': 'Ordering takes two steps',
      'why.2.s': 'Pick what you want, message us on WhatsApp. No accounts, no carts.',
      'why.3.t': 'Ready to give',
      'why.3.s': 'Gift orders are packed so they arrive looking the part.',
      'how.eyebrow': 'How to order',
      'how.title': 'Three steps',
      'how.1.t': 'Browse',
      'how.1.s': 'Look through the range and what is available.',
      'how.2.t': 'Message us',
      'how.2.s': 'Tap order on WhatsApp and tell us what you want.',
      'how.3.t': 'Receive',
      'how.3.s': 'We prepare your order and confirm the details and delivery.',
      'contact.title': 'Want to order, or just ask?',
      'contact.sub': 'We are on WhatsApp through the day. Send a message and we will reply.',
      'contact.whatsapp': 'Open WhatsApp',
      'contact.phone': 'Call us',
      'footer.links': 'Site',
      'footer.contact': 'Contact',
      'footer.admin': 'Admin',
      'footer.rights': 'All rights reserved',
      'footer.note': 'Marshmallow in a range of shapes and flavours, made with care.',
      'sync.updated': 'Updated',
      'sync.demo': 'Not connected to the database yet',
      'stock.in': 'In stock',
      'stock.low': 'Almost gone',
      'stock.out': 'Out of stock',
      'price.ask': 'Ask for price',
      'order.short': 'Order',
      'order.unavailable': 'Out of stock',
      'demo.banner': 'This build is not connected to the database yet, so the range is empty. Connect the project to publish your items.',
      'lang.switch': 'العربية'
    }
  };

  const KEY = 'sb_lang';
  const LS = (function () {
    try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return localStorage; }
    catch (e) { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
  })();
  const urlLang = new URLSearchParams(location.search).get('lang');
  let lang = (urlLang === 'en' || urlLang === 'ar') ? urlLang : (LS.getItem(KEY) === 'en' ? 'en' : 'ar');
  const listeners = [];

  function t(k) {
    return (DICT[lang] && DICT[lang][k]) || DICT.ar[k] || k;
  }
  function pick(row, field) {
    if (!row) return '';
    if (lang === 'en') return row[field + '_en'] || row[field + '_ar'] || '';
    return row[field + '_ar'] || row[field + '_en'] || '';
  }
  function apply(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(n => {
      n.textContent = t(n.getAttribute('data-i18n'));
    });
    (root || document).querySelectorAll('[data-i18n-html]').forEach(n => {
      n.innerHTML = t(n.getAttribute('data-i18n-html'));
    });
    (root || document).querySelectorAll('[data-i18n-aria]').forEach(n => {
      n.setAttribute('aria-label', t(n.getAttribute('data-i18n-aria')));
    });
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    html.setAttribute('data-lang', lang);
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('meta.desc'));
    document.title = t('meta.title');
    document.querySelectorAll('[data-lang-btn]').forEach(b => {
      b.textContent = t('lang.switch');
      b.setAttribute('aria-label', t('lang.switch'));
    });
  }
  function set(next) {
    lang = next === 'en' ? 'en' : 'ar';
    LS.setItem(KEY, lang);
    apply();
    listeners.forEach(fn => { try { fn(lang); } catch (e) { } });
  }
  function toggle() { set(lang === 'ar' ? 'en' : 'ar'); }
  function onChange(fn) { listeners.push(fn); }

  window.App = window.App || {};
  window.App.i18n = { t, pick, apply, set, toggle, onChange, get lang() { return lang; } };
})();
