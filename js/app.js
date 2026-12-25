/* =========================================================
   EcoBazar core
   – state (cart / wishlist / auth / orders / settings) in localStorage
   – shared layout (header, nav, drawers, footer, modals)
   – product cards, quick view, toast, animations
   Every page loads data.js → app.js → (home.js) → pages.js
========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const body = document.body;
  const PAGE = body.dataset.page || '';
  const IS_HOME = body.classList.contains('home-page');

  /* ---------- storage ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('eb_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('eb_' + k, JSON.stringify(v)); } catch (e) { /* storage full / blocked */ } },
    del(k) { try { localStorage.removeItem('eb_' + k); } catch (e) { } }
  };

  /* ---------- settings: language & currency ---------- */
  const settings = Object.assign({ lang: 'Eng', cur: 'USD' }, store.get('settings', {}));
  const RATES = { USD: { s: '$', r: 1 }, Euro: { s: '€', r: 0.92 } };
  const money = n => { const c = RATES[settings.cur] || RATES.USD; return c.s + (n * c.r).toFixed(2); };
  const t = (k, fallback) => (settings.lang === 'Bangla' && EB.i18n.Bangla[k]) || fallback;

  /* ---------- products ---------- */
  const products = EB.products;
  const byId = id => products.find(p => p.id === Number(id));
  // Online product image URLs are maintained in js/data.js (EB.photos).
  // If a product has no online URL, use its local file in Images/Products.
  const photoSrc = fileName => (EB.photos && EB.photos[fileName]) || `./Images/Products/${fileName}`;
  const imgSrc = p => photoSrc(p.image);
  const productUrl = p => `product.html?id=${p.id}`;
  const stars = r => '★'.repeat(Math.round(r)) + '<span class="empty">' + '★'.repeat(5 - Math.round(r)) + '</span>';
  const catLabel = key => (EB.categories.find(c => c.key === key) || { label: key }).label;

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, type = 'ok') {
    let el = $('#productToast');
    if (!el) return;
    el.classList.toggle('error', type === 'error');
    el.querySelector('i').className = type === 'error' ? 'bi bi-exclamation-circle-fill' : 'bi bi-check-circle-fill';
    el.querySelector('span').textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* =========================================================
     CART
  ========================================================= */
  let cart = store.get('cart', []);           // [{id, qty}]
  let wishlist = store.get('wishlist', []);   // [id]
  const emit = n => document.dispatchEvent(new CustomEvent(n));
  const saveCart = () => { store.set('cart', cart); emit('eb:cart'); };
  const saveWish = () => { store.set('wishlist', wishlist); emit('eb:wishlist'); };

  const Cart = {
    items() { return cart.map(i => ({ ...i, p: byId(i.id) })).filter(i => i.p); },
    count() { return cart.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return this.items().reduce((s, i) => s + i.p.price * i.qty, 0); },
    coupon() { const code = store.get('coupon', ''); return EB.coupons[code] ? code : ''; },
    discount() {
      const c = EB.coupons[this.coupon()]; const sub = this.subtotal();
      if (!c || sub === 0) return 0;
      if (c.min && sub < c.min) return 0;
      return c.type === 'percent' ? +(sub * c.value / 100).toFixed(2) : Math.min(c.value, sub);
    },
    shipping() { return 0; },
    total() { return Math.max(0, this.subtotal() - this.discount() + this.shipping()); },
    add(id, qty = 1, srcEl) {
      const p = byId(id); if (!p) return;
      if (p.stock <= 0) { toast('Sorry, this product is out of stock', 'error'); return; }
      const row = cart.find(i => i.id === p.id);
      const next = (row ? row.qty : 0) + qty;
      if (next > p.stock) { toast(`Only ${p.stock} left in stock`, 'error'); return; }
      if (row) row.qty = next; else cart.push({ id: p.id, qty });
      saveCart(); toast(`${p.name} added to cart!`);
      if (srcEl) flyToCart(srcEl);
      const hd = $('.cart-icon-wrap'); if (hd) { hd.classList.remove('bump'); void hd.offsetWidth; hd.classList.add('bump'); }
    },
    setQty(id, qty) {
      const p = byId(id); const row = cart.find(i => i.id === Number(id)); if (!row || !p) return;
      if (qty < 1) return this.remove(id);
      row.qty = Math.min(qty, p.stock); saveCart();
    },
    remove(id) { cart = cart.filter(i => i.id !== Number(id)); saveCart(); },
    clear() { cart = []; store.del('coupon'); saveCart(); },
    applyCoupon(code) {
      code = (code || '').trim().toUpperCase();
      const c = EB.coupons[code];
      if (!code) return { ok: false, msg: 'Please enter a coupon code' };
      if (!c) return { ok: false, msg: 'Invalid coupon code' };
      if (c.min && this.subtotal() < c.min) return { ok: false, msg: `This coupon needs a minimum order of $${c.min}` };
      store.set('coupon', code); emit('eb:cart');
      return { ok: true, msg: `Coupon applied: ${c.label}` };
    },
    removeCoupon() { store.del('coupon'); emit('eb:cart'); }
  };

  const Wish = {
    has: id => wishlist.includes(Number(id)),
    items: () => wishlist.map(byId).filter(Boolean),
    toggle(id) {
      id = Number(id); const p = byId(id); if (!p) return;
      if (this.has(id)) { wishlist = wishlist.filter(x => x !== id); toast('Removed from wishlist'); }
      else { wishlist.push(id); toast('Added to wishlist!'); }
      saveWish();
    },
    remove(id) { wishlist = wishlist.filter(x => x !== Number(id)); saveWish(); }
  };

  function flyToCart(srcEl) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = srcEl.closest('.product-card, .featured-card, .mini-product, .product-modal-content, .product-detail');
    const img = card && (card.querySelector('img:not([hidden])'));
    const target = $('.cart-icon-wrap') && ($('.cart-icon-wrap').offsetParent ? $('.cart-icon-wrap') : $('.mb-cart'));
    if (!img || !target) return;
    const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const clone = img.cloneNode(); clone.className = 'fly-img';
    Object.assign(clone.style, { left: a.left + 'px', top: a.top + 'px', width: Math.min(a.width, 120) + 'px', height: Math.min(a.height, 120) + 'px' });
    document.body.appendChild(clone);
    const dx = b.left + b.width / 2 - (a.left + Math.min(a.width, 120) / 2), dy = b.top + b.height / 2 - (a.top + Math.min(a.height, 120) / 2);
    const anim = clone.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: .3 }], { duration: 750, easing: 'cubic-bezier(.5,-.2,.8,.6)' });
    anim.onfinish = () => clone.remove();
  }

  /* =========================================================
     AUTH
  ========================================================= */
  const DEMO = { id: 1, firstName: 'Dianne', lastName: 'Russell', email: 'dianne.russell@gmail.com', password: 'password123', phone: '(671) 555-0110', avatar: '', company: 'Zakirsoft', billing: { street: '4140 Parker Rd. Allentown', country: 'United States', state: 'New Mexico', zip: '31134', email: 'dianne.russell@gmail.com', phone: '(671) 555-0110', first: 'Dianne', last: 'Russell', company: 'Zakirsoft' } };
  function users() {
    let u = store.get('users', null);
    if (!u) { u = [DEMO]; store.set('users', u); }
    return u;
  }
  const Auth = {
    demo: DEMO,
    user() { const e = store.get('session', ''); return e ? users().find(u => u.email === e) || null : null; },
    login(email, pw, remember) {
      email = (email || '').trim().toLowerCase();
      const u = users().find(x => x.email.toLowerCase() === email);
      if (!u) return { ok: false, msg: 'No account found with this email' };
      if (u.password !== pw) return { ok: false, msg: 'Incorrect password' };
      store.set('session', u.email); store.set('remember', !!remember);
      return { ok: true, user: u };
    },
    signup(email, pw) {
      email = (email || '').trim().toLowerCase();
      const list = users();
      if (list.some(x => x.email.toLowerCase() === email)) return { ok: false, msg: 'An account with this email already exists' };
      const name = email.split('@')[0].replace(/[._-]+/g, ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1));
      const u = { id: Date.now(), firstName: name[0] || 'New', lastName: name[1] || 'Customer', email, password: pw, phone: '', avatar: '', company: '', billing: { first: name[0] || '', last: name[1] || '', company: '', street: '', country: 'United States', state: '', zip: '', email, phone: '' } };
      list.push(u); store.set('users', list); store.set('session', email);
      return { ok: true, user: u };
    },
    update(patch) {
      const list = users(); const me = this.user(); if (!me) return null;
      const i = list.findIndex(x => x.email === me.email);
      list[i] = { ...me, ...patch }; store.set('users', list);
      if (patch.email) store.set('session', patch.email);
      return list[i];
    },
    logout() { store.del('session'); toast('You have been logged out'); setTimeout(() => location.href = 'login.html', 600); },
    guard() { if (!this.user()) { location.replace('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search)); return false; } return true; },
    name(u) { return u ? `${u.firstName} ${u.lastName}`.trim() : ''; }
  };

  /* =========================================================
     ORDERS
  ========================================================= */
  const STEPS = ['Order received', 'Processing', 'On the way', 'Delivered'];
  function seedOrders(email) {
    return EB.seedOrders.map(([id, date, status, items, payment]) => ({
      id, date, status, fixed: true, email, payment,
      items: items.map(([pid, qty]) => ({ id: pid, qty, price: byId(pid).price })),
      discount: 0, shipping: 0
    }));
  }
  const Orders = {
    all() {
      let list = store.get('orders', null);
      if (!list) { list = seedOrders(DEMO.email); store.set('orders', list); }
      return list;
    },
    forUser(u) { return this.all().filter(o => u && o.email === u.email).sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id); },
    get(id) { return this.all().find(o => String(o.id) === String(id).replace('#', '')); },
    status(o) {
      if (o.fixed) return o.status;
      const mins = (Date.now() - o.created) / 60000;
      return mins < 1 ? 'Processing' : mins < 3 ? 'On the way' : 'Completed';
    },
    step(o) { const s = this.status(o); return s === 'Completed' ? 4 : s === 'On the way' ? 3 : s === 'Processing' ? 2 : 1; },
    subtotal(o) { return o.items.reduce((s, i) => s + i.price * i.qty, 0); },
    total(o) { return Math.max(0, this.subtotal(o) - (o.discount || 0) + (o.shipping || 0)); },
    countItems(o) { return o.items.reduce((s, i) => s + i.qty, 0); },
    place(info) {
      const list = this.all();
      let id; do { id = Math.floor(1000 + Math.random() * 8999); } while (list.some(o => o.id === id));
      const order = {
        id, created: Date.now(), date: new Date().toISOString().slice(0, 10), email: info.email, status: 'Processing', fixed: false,
        payment: info.payment, billing: info.billing, shipping_addr: info.shipping_addr, notes: info.notes || '',
        items: Cart.items().map(i => ({ id: i.id, qty: i.qty, price: i.p.price })),
        discount: Cart.discount(), shipping: Cart.shipping(), coupon: Cart.coupon()
      };
      list.unshift(order); store.set('orders', list);
      store.set('lastOrder', id);
      return order;
    }
  };
  const fmtDate = (d, opt) => new Date(d).toLocaleDateString('en-US', opt || { day: 'numeric', month: 'short', year: 'numeric' });

  /* =========================================================
     LAYOUT
  ========================================================= */
  const NAV = [
    ['home', 'Home', 'index.html', [['Home 01', 'index.html'], ['Home 02 (Sidebar)', 'home-2.html'], ['Home 03', 'home-3.html'], ['Home 04', 'home-4.html']]],
    ['shop', 'Shop', 'shop.html', [['Shop (Sidebar filters)', 'shop.html'], ['Shop (Top filters)', 'shop-2.html'], ['Product details', 'product.html?id=1'], ['Wishlist', 'wishlist.html'], ['Shopping cart', 'cart.html'], ['Checkout', 'checkout.html']]],
    ['pages', 'Pages', '#', [['About us', 'about.html'], ['Contact', 'contact.html'], ['FAQs', 'faq.html'], ['Sign in', 'login.html'], ['Create account', 'signup.html'], ['Dashboard', 'dashboard.html'], ['Order history', 'order-history.html'], ['Settings', 'settings.html'], ['Track order', 'track-order.html'], ['Terms & Conditions', 'terms.html'], ['Privacy policy', 'privacy.html']]],
    ['blog', 'Blog', 'blog.html', [['Blog list', 'blog.html'], ['Single blog', 'blog-single.html?id=1']]],
    ['about', 'About Us', 'about.html'],
    ['contact', 'Contact Us', 'contact.html']
  ];
  const trNav = { home: 'home', shop: 'shop', pages: 'pages', blog: 'blog', about: 'about', contact: 'contact' };

  function headerHTML() {
    const nav = NAV.map(([key, label, href, dd]) => `
      <div class="nav-item${dd ? ' has-dd' : ''}">
        <a href="${href}" class="${body.dataset.nav === key ? 'active' : ''}" data-i18n="${trNav[key]}">${t(trNav[key], label)}</a>${dd ? '<i class="bi bi-chevron-down dd-caret"></i>' : ''}
        ${dd ? `<div class="dd">${dd.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</div>` : ''}
      </div>`).join('');
    const mnav = NAV.map(([key, label, href]) => `<a href="${href === '#' ? 'about.html' : href}">${label}</a>`).join('');
    const cats = EB.categories.map(c => `<a href="shop.html?cat=${c.key}"><i class="bi ${c.icon}"></i> ${c.label}</a>`).join('');
    const sel = (id, opts, cur) => `<select aria-label="${id}" id="${id}">${opts.map(o => `<option value="${o[0]}"${o[0] === cur ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`;
    return `
    <div class="top-strip"><div class="container d-flex justify-content-between align-items-center">
      <a class="store-location" href="contact.html"><i class="bi bi-geo-alt"></i><span data-i18n="store">${t('store', 'Store Location: Lincoln- 344, Illinois, Chicago, USA')}</span></a>
      <div class="top-options">
        ${sel('desktopLanguage', [['Eng', 'Eng'], ['Bangla', 'Bangla']], settings.lang)}
        ${sel('desktopCurrency', [['USD', 'USD'], ['Euro', 'Euro']], settings.cur)}
        <span class="account-links"></span>
      </div></div></div>

    <header class="main-header"><div class="container header-inner">
      <button class="icon-btn mobile-menu-trigger" id="mobileMenuBtn" aria-label="Open menu"><i class="bi bi-list"></i></button>
      <a class="brand" href="index.html"><img src="./Images/logo.png" alt="Ecobazar"></a>
      <form class="desktop-search" id="desktopSearchForm" action="shop.html" autocomplete="off">
        <i class="bi bi-search"></i><input type="search" name="q" id="hdrSearch" placeholder="${t('searchPh', 'Search')}" aria-label="Search products" data-i18n-ph="searchPh">
        <button type="submit" data-i18n="search">${t('search', 'Search')}</button>
        <div class="search-suggest" id="searchSuggest"></div>
      </form>
      <div class="header-actions">
        <button class="icon-btn desktop-search-trigger" id="searchOpenBtn" aria-label="Search"><i class="bi bi-search"></i></button>
        <button class="icon-btn wish-btn" id="wishlistOpenBtn" aria-label="Wishlist"><i class="bi bi-heart"></i><small class="badge-dot" id="wishCount">0</small></button>
        <span class="action-divider"></span>
        <button class="cart-summary" id="cartOpenBtn" aria-label="Shopping cart">
          <span class="cart-icon-wrap"><i class="bi bi-bag"></i><small id="cartCount">0</small></span>
          <span class="cart-copy"><small data-i18n="cart">${t('cart', 'Shopping cart:')}</small><strong id="cartTotal">$0.00</strong></span>
        </button>
      </div></div></header>

    <nav class="main-nav"><div class="container nav-inner">
      <div class="nav-links">${nav}</div>
      <a class="phone-link" href="tel:2195550114"><i class="bi bi-telephone"></i> (219) 555-0114</a>
    </div></nav>

    <div class="mobile-menu-backdrop" id="menuBackdrop"></div>
    <aside class="mobile-menu" id="mobileMenu" aria-hidden="true">
      <div class="mobile-menu-head"><a class="brand" href="index.html"><img src="./Images/logo.png" alt="Ecobazar"></a>
        <button class="icon-btn" id="mobileMenuClose" aria-label="Close menu"><i class="bi bi-x-lg"></i></button></div>
      <div class="mobile-menu-body">
        <div class="mobile-menu-tabs"><button class="menu-tab active" data-tab="categories">Categories</button><button class="menu-tab" data-tab="navigation">Navigation</button></div>
        <div class="menu-panel active" id="categoriesPanel">${cats}</div>
        <div class="menu-panel" id="navigationPanel">${mnav}<a href="wishlist.html">Wishlist</a><a href="track-order.html">Track Order</a><a href="faq.html">FAQs</a></div>
        <div class="mobile-settings"><p>Preferences</p>
          <label for="mobileLanguage">Language</label>${sel('mobileLanguage', [['Eng', 'English'], ['Bangla', 'বাংলা']], settings.lang)}
          <label for="mobileCurrency">Currency</label>${sel('mobileCurrency', [['USD', 'USD ($)'], ['Euro', 'Euro (€)']], settings.cur)}
          <span class="mobile-account"></span>
        </div>
        <a class="phone-link mobile-phone" href="tel:2195550114"><i class="bi bi-telephone"></i> (219) 555-0114</a>
      </div>
    </aside>

    <div class="modal-layer" id="searchModal" aria-hidden="true"><div class="search-modal">
      <button class="modal-close" data-close="searchModal" aria-label="Close search"><i class="bi bi-x-lg"></i></button>
      <span class="eyebrow">FIND YOUR FAVORITES</span><h2>What are you looking for?</h2>
      <form class="popup-search-form" id="popupSearchForm" action="shop.html"><i class="bi bi-search"></i><input type="search" name="q" placeholder="Search products..." aria-label="Search products"><button type="submit">Search</button></form>
      <div class="m-suggest" id="mSuggest" aria-live="polite"></div>
      <div class="popular-searches"><span>Popular:</span><a href="shop.html?cat=Vegetable">Vegetables</a><a href="shop.html?cat=Fruit">Fruits</a><a href="shop.html?q=organic">Organic</a></div>
    </div></div>

    <div class="drawer-backdrop" id="drawerBackdrop"></div>
    <aside class="side-drawer" id="wishlistDrawer" aria-hidden="true">
      <div class="drawer-head"><h3>My Wishlist <span id="drawerWishCount"></span></h3><button class="icon-btn drawer-close" aria-label="Close wishlist"><i class="bi bi-x-lg"></i></button></div>
      <div class="drawer-body" id="wishDrawerBody"></div>
      <div class="cart-footer" id="wishDrawerFoot"><a class="green-button w-100" href="wishlist.html">View Wishlist</a></div>
    </aside>
    <aside class="side-drawer" id="cartDrawer" aria-hidden="true">
      <div class="drawer-head"><h3>Shopping Cart <span id="drawerCartCount">(0)</span></h3><button class="icon-btn drawer-close" aria-label="Close cart"><i class="bi bi-x-lg"></i></button></div>
      <div class="drawer-body" id="cartDrawerBody"></div>
      <div class="cart-footer" id="cartDrawerFoot">
        <div class="cart-foot-row"><span id="drawerItemCount">0 Product</span><strong id="drawerSubtotal">$0.00</strong></div>
        <a class="green-button w-100" href="checkout.html">Checkout</a>
        <a class="soft-button w-100" href="cart.html">Go To Cart</a>
      </div>
    </aside>`;
  }

  function footerHTML() {
    const cols = `
      <div class="footer-column"><h3 data-i18n="myAccount">${t('myAccount', 'My Account')}</h3><ul>
        <li><a href="dashboard.html">My Account</a></li><li><a href="order-history.html">Order History</a></li><li><a href="cart.html">Shopping Cart</a></li><li><a href="wishlist.html">Wishlist</a></li><li><a href="settings.html">Settings</a></li></ul></div>
      <div class="footer-column"><h3 data-i18n="helps">${t('helps', 'Helps')}</h3><ul>
        <li><a href="contact.html">Contact</a></li><li><a href="faq.html">FAQs</a></li><li><a href="terms.html">Terms &amp; Conditions</a></li><li><a href="privacy.html">Privacy Policy</a></li></ul></div>
      <div class="footer-column"><h3>Proxy</h3><ul>
        <li><a href="about.html">About</a></li><li><a href="shop.html">Shop</a></li><li><a href="shop-2.html">Product</a></li><li><a href="product.html?id=1">Products Details</a></li><li><a href="track-order.html">Track Order</a></li></ul></div>`;
    const pay = `<div class="payment-methods">
      <span class="payment-logo apple-pay"><i class="bi bi-apple"></i> Pay</span><span class="payment-logo visa">VISA</span><span class="payment-logo discover">DISCOVER</span>
      <span class="payment-logo mastercard"><i class="bi bi-circle-fill"></i><i class="bi bi-circle-fill"></i></span>
      <span class="payment-logo secure"><i class="bi bi-shield-lock"></i> Secure<br>Payment</span></div>`;
    const social = `<div class="footer-social"><a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a><a href="#" aria-label="Twitter"><i class="bi bi-twitter"></i></a><a href="#" aria-label="Pinterest"><i class="bi bi-pinterest"></i></a><a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a></div>`;
    const nl = (cls) => `<form class="newsletter-form" id="newsletterForm${cls}" novalidate><input type="email" placeholder="${t('emailPh', 'Your email address')}" aria-label="Email" required><button type="submit" data-i18n="subscribe">${t('subscribe', 'Subscribe')}</button></form>`;

    if (IS_HOME) {
      return `
      <section class="newsletter-section"><div class="container newsletter-container">
        <a href="index.html" class="footer-brand"><img src="./Images/logo.png" alt="EcoBazar Logo" ></a>
        <div class="newsletter-content"><h3 data-i18n="newsletter">${t('newsletter', 'Subscribe our Newsletter')}</h3><p data-i18n="newsletterSub">${t('newsletterSub', 'Stay updated with our latest offers and fresh products.')}</p></div>
        ${nl('')}</div></section>
      <footer class="main-footer"><div class="container">
        <div class="footer-content">
          <div class="footer-column footer-about"><h3>About Ecobazar</h3><p>Morbi cursus porttitor enim lobortis molestie. Duis gravida turpis dui, eget bibendum magna congue nec.</p>
            <div class="footer-contact"><a href="tel:2195550114">(219) 555-0114</a><span>or</span><a href="mailto:proxy@gmail.com">Proxy@gmail.com</a></div></div>
          ${cols}
          <div class="footer-column instagram-column"><h3>Instagram</h3><div class="instagram-gallery">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<a href="#"><img src="./Images/instagram${n}.png" alt="Instagram post ${n}" loading="lazy"></a>`).join('')}</div></div>
        </div>
        <div class="footer-bottom">${social}<p class="copyright">© Ecobazar eCommerce. All Rights Reserved.</p>${pay}</div>
      </div></footer>`;
    }
    return `
      <section class="nl-bar"><div class="container nl-inner">
        <div class="nl-text"><h3 data-i18n="newsletter">${t('newsletter', 'Subscribe our Newsletter')}</h3><p>Fresh groceries, carefully picked and delivered to your door. </p></div>
        ${nl('')}${social.replace('footer-social', 'footer-social nl-social')}</div></section>
      <footer class="dark-footer"><div class="container">
        <div class="footer-content">
          <div class="footer-column footer-about"><a class="brand light" href="index.html"><img src="./Images/logo-white.png" alt="Ecobazar"></a>
            <p>Morbi cursus porttitor enim lobortis molestie. Duis gravida turpis dui, eget bibendum magna congue nec.</p>
            <div class="footer-contact"><a href="tel:2195550114">(219) 555-0114</a><span>or</span><a href="mailto:proxy@gmail.com">Proxy@gmail.com</a></div></div>
          ${cols}
          <div class="footer-column"><h3 data-i18n="categories">${t('categories', 'Categories')}</h3><ul>
            <li><a href="shop.html?cat=Fruit">Fruit &amp; Vegetables</a></li><li><a href="shop.html?cat=Meat">Meat &amp; Fish</a></li><li><a href="shop.html?cat=Breakfast">Bread &amp; Bakery</a></li><li><a href="shop.html?cat=Other">Beauty &amp; Health</a></li></ul></div>
        </div>
        <div class="footer-bottom"><p class="copyright">Ecobazar eCommerce © 2026. All Rights Reserved</p>${pay}</div>
      </div></footer>`;
  }

  function globalsHTML() {
    const tabs = [['index.html', 'bi-house-door', 'Home', 'home'], ['shop.html', 'bi-grid', 'Shop', 'shop'], ['#wish', 'bi-heart', 'Wishlist', ''], ['#cart', 'bi-bag', 'Cart', ''], [Auth.user() ? 'dashboard.html' : 'login.html', 'bi-person', 'Account', 'account']];
    return `
    <div class="product-modal" id="productModal" aria-hidden="true"><div class="product-modal-content">
      <button class="product-modal-close" id="closeProductModal" aria-label="Close"><i class="bi bi-x-lg"></i></button>
      <div class="modal-product-image"><img src="" id="modalProductImage" alt="Product"></div>
      <div class="modal-product-info">
        <span class="modal-category" id="modalCategory"></span><h2 id="modalProductName"></h2>
        <div class="stars" id="modalStars"></div><h3 id="modalProductPrice"></h3>
        <p>Fresh quality products, carefully selected for your everyday needs. Enjoy quality and freshness with every purchase.</p>
        <div class="quantity-control"><button id="quantityMinus" aria-label="Decrease">−</button><span id="quantityValue">1</span><button id="quantityPlus" aria-label="Increase">+</button></div>
        <div class="modal-actions"><button class="modal-add-cart" id="modalAddCart">Add to Cart <i class="bi bi-bag"></i></button><button class="modal-wishlist" id="modalWishlist" aria-label="Wishlist"><i class="bi bi-heart"></i></button></div>
        <button class="modal-buy-now" id="modalBuyNow">Buy Now</button>
        <a class="modal-details-link" id="modalDetails" href="#">View full details <i class="bi bi-arrow-right"></i></a>
      </div></div></div>

    <div class="nl-popup" id="nlPopup" aria-hidden="true"><div class="nl-popup-box">
      <button class="nl-popup-close" id="nlPopupClose" aria-label="Close"><i class="bi bi-x-lg"></i></button>
      <div class="nl-popup-img"><img src="./Images/newsletter-popup.jpg" alt="" onerror="this.parentNode.classList.add('noimg')"></div>
      <div class="nl-popup-body"><h2>Subcribe to Our Newsletter</h2>
        <p>Subscribe to our newletter and Save your <strong>20% money</strong> with discount code today.</p>
        <form class="nl-popup-form" id="nlPopupForm" novalidate><input type="email" placeholder="Enter your email" aria-label="Email" required><button type="submit">Subscribe</button></form>
        <label class="nl-check"><input type="checkbox" id="nlDontShow"> Do not show this window</label></div></div></div>

    <div class="product-toast" id="productToast"><i class="bi bi-check-circle-fill"></i><span>Successfully added!</span></div>
    <button class="back-top" id="backTop" aria-label="Back to top"><i class="bi bi-arrow-up"></i></button>
    <div class="scroll-progress" id="scrollProgress"></div>
    <nav class="mobile-bottom-nav" aria-label="Quick navigation">${tabs.map(([h, ic, l, k]) => `<a href="${h.startsWith('#') ? '#' : h}" data-open="${h.startsWith('#') ? h.slice(1) : ''}" class="${k && body.dataset.nav === k ? 'active' : ''} ${l === 'Cart' ? 'mb-cart' : ''}"><i class="bi ${ic}"></i><span>${l}</span>${l === 'Cart' ? '<small class="mb-badge" id="mbCartCount">0</small>' : ''}${l === 'Wishlist' ? '<small class="mb-badge" id="mbWishCount">0</small>' : ''}</a>`).join('')}</nav>`;
  }

  function mountLayout() {
    const h = $('#siteHeader'), f = $('#siteFooter');
    if (h) h.outerHTML = headerHTML();
    if (f) f.outerHTML = footerHTML();
    body.insertAdjacentHTML('beforeend', globalsHTML());
  }

  /* ---------- header / drawers refresh ---------- */
  function renderAccountLinks() {
    const u = Auth.user();
    const html = u
      ? `<a href="dashboard.html" class="signin-link"><i class="bi bi-person-circle"></i> ${esc(u.firstName)}</a><a href="#" class="logout-link" data-logout>${t('logout', 'Log out')}</a>`
      : `<a href="login.html" class="signin-link" data-i18n="signin">${t('signin', 'Sign In / Sign Up')}</a>`;
    $$('.account-links').forEach(el => el.innerHTML = html);
    $$('.mobile-account').forEach(el => el.innerHTML = u ? `<a href="dashboard.html" class="mobile-signin">${esc(Auth.name(u))} – Dashboard</a><a href="#" data-logout class="mobile-signin">Log out</a>` : `<a href="login.html" class="mobile-signin">Sign In / Sign Up</a>`);
  }
  const miniRow = (i, removable) => `
    <div class="drawer-item" data-id="${i.p.id}">
      <a href="${productUrl(i.p)}" class="di-img"><img src="${imgSrc(i.p)}" alt="${esc(i.p.name)}"></a>
      <div class="di-info"><a href="${productUrl(i.p)}">${esc(i.p.name)}</a>
        <small>${i.qty} kg x <b>${money(i.p.price)}</b></small>
        <div class="di-qty"><button data-dec aria-label="Decrease">−</button><span>${i.qty}</span><button data-inc aria-label="Increase">+</button></div></div>
      <button class="di-remove" data-remove aria-label="Remove"><i class="bi bi-x"></i></button></div>`;

  function refreshCart() {
    const items = Cart.items();
    $$('#cartCount').forEach(e => e.textContent = Cart.count());
    $$('#cartTotal').forEach(e => e.textContent = money(Cart.subtotal()));
    $$('#mbCartCount').forEach(e => { e.textContent = Cart.count(); e.style.display = Cart.count() ? 'grid' : 'none'; });
    const dc = $('#drawerCartCount'); if (dc) dc.textContent = `(${Cart.count()})`;
    const body_ = $('#cartDrawerBody'); if (!body_) return;
    body_.innerHTML = items.length ? items.map(i => miniRow(i)).join('') : `<div class="drawer-empty"><i class="bi bi-bag"></i><h4>Your cart is empty</h4><p>Looks like you haven't added anything yet.</p><a class="green-button" href="shop.html">Start shopping</a></div>`;
    $('#cartDrawerFoot').style.display = items.length ? '' : 'none';
    $('#drawerItemCount').textContent = `${items.length} Product${items.length === 1 ? '' : 's'}`;
    $('#drawerSubtotal').textContent = money(Cart.subtotal());
  }
  function refreshWish() {
    const items = Wish.items();
    $$('#wishCount').forEach(e => { e.textContent = items.length; e.style.display = items.length ? 'grid' : 'none'; });
    $$('#mbWishCount').forEach(e => { e.textContent = items.length; e.style.display = items.length ? 'grid' : 'none'; });
    const dc = $('#drawerWishCount'); if (dc) dc.textContent = items.length ? `(${items.length})` : '';
    const b = $('#wishDrawerBody'); if (!b) return;
    b.innerHTML = items.length ? items.map(p => `
      <div class="drawer-item" data-id="${p.id}"><a href="${productUrl(p)}" class="di-img"><img src="${imgSrc(p)}" alt="${esc(p.name)}"></a>
        <div class="di-info"><a href="${productUrl(p)}">${esc(p.name)}</a><small><b>${money(p.price)}</b> ${p.stock ? '<span class="in">In Stock</span>' : '<span class="out">Out of Stock</span>'}</small>
        <button class="di-add" data-add ${p.stock ? '' : 'disabled'}>Add to Cart</button></div>
        <button class="di-remove" data-remove aria-label="Remove"><i class="bi bi-x"></i></button></div>`).join('')
      : `<div class="drawer-empty"><i class="bi bi-heart"></i><h4>Your wishlist is empty</h4><p>Save products you love and find them here.</p><a class="green-button" href="shop.html">Continue shopping</a></div>`;
    $('#wishDrawerFoot').style.display = items.length ? '' : 'none';
    // sync hearts on page
    $$('.wishlist-btn').forEach(b => {
      const id = b.closest('[data-id]')?.dataset.id; const on = Wish.has(id);
      b.classList.toggle('active', on); const i = b.querySelector('i'); if (i) i.className = 'bi ' + (on ? 'bi-heart-fill' : 'bi-heart');
    });
  }

  /* ---------- drawers / menu / search ---------- */
  function closeOverlays() {
    $$('.side-drawer.open, .mobile-menu.open, .modal-layer.open').forEach(e => { e.classList.remove('open'); e.setAttribute('aria-hidden', 'true'); });
    $('#drawerBackdrop')?.classList.remove('open'); $('#menuBackdrop')?.classList.remove('open');
    closeQuickView(); document.body.classList.remove('no-scroll');
  }
  function openDrawer(kind) {
    const d = $(kind === 'cart' ? '#cartDrawer' : '#wishlistDrawer'); if (!d) return;
    closeOverlays(); d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); $('#drawerBackdrop').classList.add('open'); document.body.classList.add('no-scroll');
  }
  function bindLayout() {
    $('#cartOpenBtn')?.addEventListener('click', () => openDrawer('cart'));
    $('#wishlistOpenBtn')?.addEventListener('click', () => openDrawer('wish'));
    $('#drawerBackdrop')?.addEventListener('click', closeOverlays);
    $$('.drawer-close').forEach(b => b.addEventListener('click', closeOverlays));
    $$('.mobile-bottom-nav [data-open]').forEach(a => { if (a.dataset.open) a.addEventListener('click', e => { e.preventDefault(); openDrawer(a.dataset.open === 'cart' ? 'cart' : 'wish'); }); });
    // mobile menu
    const mm = $('#mobileMenu'), mb = $('#menuBackdrop');
    $('#mobileMenuBtn')?.addEventListener('click', () => { mm.classList.add('open'); mb.classList.add('open'); mm.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll'); });
    const closeMenu = () => { mm.classList.remove('open'); mb.classList.remove('open'); document.body.classList.remove('no-scroll'); };
    $('#mobileMenuClose')?.addEventListener('click', closeMenu); mb?.addEventListener('click', closeMenu);
    $$('.menu-tab').forEach(tab => tab.addEventListener('click', () => {
      $$('.menu-tab').forEach(i => i.classList.toggle('active', i === tab)); $$('.menu-panel').forEach(p => p.classList.remove('active')); $('#' + tab.dataset.tab + 'Panel').classList.add('active');
    }));
    // search modal
    const sm = $('#searchModal');
    $('#searchOpenBtn')?.addEventListener('click', () => { sm.classList.add('open'); sm.setAttribute('aria-hidden', 'false'); setTimeout(() => $('input', sm).focus(), 120); });
    $$('[data-close="searchModal"]').forEach(b => b.addEventListener('click', closeOverlays));
    sm?.addEventListener('click', e => { if (e.target === sm) closeOverlays(); });
    // language / currency
    [['#desktopLanguage', '#mobileLanguage', 'lang'], ['#desktopCurrency', '#mobileCurrency', 'cur']].forEach(([a, b, key]) => {
      [a, b].forEach(sel => $(sel)?.addEventListener('change', e => { settings[key] = e.target.value; store.set('settings', settings); location.reload(); }));
    });
    // drawer clicks (qty / remove / add)
    document.addEventListener('click', e => {
      const row = e.target.closest('.drawer-item'); if (!row) return;
      const id = Number(row.dataset.id), inCart = row.closest('#cartDrawer');
      if (e.target.closest('[data-remove]')) { inCart ? Cart.remove(id) : Wish.remove(id); }
      else if (e.target.closest('[data-inc]')) { const r = cart.find(i => i.id === id); Cart.setQty(id, r.qty + 1); }
      else if (e.target.closest('[data-dec]')) { const r = cart.find(i => i.id === id); Cart.setQty(id, r.qty - 1); }
      else if (e.target.closest('[data-add]')) { Cart.add(id, 1); }
    });
    // logout links
    document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) { e.preventDefault(); Auth.logout(); } });
    // phone and tablet search: picks before typing, matches while typing
    const mInp = $('#popupSearchForm input'), mBox = $('#mSuggest');
    if (mInp && mBox) {
      const draw = () => {
        const q = mInp.value.trim().toLowerCase();
        const list = q ? products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) : products.filter(p => p.stock > 0).sort((a, b) => b.rating - a.rating);
        mBox.innerHTML = `<h3>${q ? 'Matching products' : 'Recommended for you'}</h3>` + (list.length ? list.slice(0, 6).map(p => `<a href="${productUrl(p)}"><img src="${imgSrc(p)}" alt=""><span>${esc(p.name)}</span><b>${money(p.price)}</b></a>`).join('') : '<p>No products found. Try another name.</p>');
      };
      mInp.addEventListener('input', draw);
      $('#searchOpenBtn')?.addEventListener('click', draw);
    }
    // search suggestions
    const inp = $('#hdrSearch'), box = $('#searchSuggest');
    if (inp && box) {
      inp.addEventListener('input', () => {
        const q = inp.value.trim().toLowerCase(); if (q.length < 2) { box.classList.remove('open'); return; }
        const hits = products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 5);
        box.innerHTML = hits.length ? hits.map(p => `<a href="${productUrl(p)}"><img src="${imgSrc(p)}" alt=""><span>${esc(p.name)}</span><b>${money(p.price)}</b></a>`).join('') + `<a class="see-all" href="shop.html?q=${encodeURIComponent(q)}">See all results for “${esc(q)}”</a>` : `<p>No products found</p>`;
        box.classList.add('open');
      });
      document.addEventListener('click', e => { if (!e.target.closest('.desktop-search')) box.classList.remove('open'); });
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlays(); });
    // sticky header + back-to-top + progress
    const hdr = $('.main-header'), bt = $('#backTop'), pg = $('#scrollProgress');
    const onScroll = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      hdr?.classList.toggle('stuck', y > 120); bt?.classList.toggle('show', y > 500);
      if (pg) pg.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    bt?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* =========================================================
     PRODUCT CARDS + QUICK VIEW
  ========================================================= */
  function badges(p) {
    if (p.stock <= 0) return '<span class="product-badge oos">Out of Stock</span>';
    if (p.badge) return `<span class="product-badge ${/sale/i.test(p.badge) ? '' : 'info'}">${esc(p.badge)}</span>`;
    return '';
  }
  const priceHTML = p => `${money(p.price)}${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ''}`;
  function card(p, delay = 0) {
    const on = Wish.has(p.id);
    return `<div class="product-card" data-id="${p.id}" style="animation-delay:${delay}ms">
      <div class="product-image">${badges(p)}
        <a href="${productUrl(p)}" class="pi-link" aria-label="${esc(p.name)}"><img src="${imgSrc(p)}" alt="${esc(p.name)}" loading="lazy"></a>
        <div class="product-hover">
          <button class="wishlist-btn ${on ? 'active' : ''}" aria-label="Add to wishlist"><i class="bi ${on ? 'bi-heart-fill' : 'bi-heart'}"></i></button>
          <button class="quick-view-btn" aria-label="Quick view"><i class="bi bi-eye"></i></button></div></div>
      <div class="product-info"><p><a href="${productUrl(p)}">${esc(p.name)}</a></p><strong>${priceHTML(p)}</strong>
        <div class="product-bottom"><span class="stars">${stars(p.rating)}</span>
          ${p.stock ? `<span class="card-qty"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><b aria-live="polite">1</b><button type="button" data-q="1" aria-label="Increase quantity">+</button></span>` : ''}
          <button class="add-cart-btn" aria-label="Add to cart" ${p.stock ? '' : 'disabled'}><i class="bi bi-bag"></i></button></div></div></div>`;
  }
  function mini(p) {
    return `<div class="mini-product" data-id="${p.id}"><a href="${productUrl(p)}" class="mini-img"><img src="${imgSrc(p)}" alt="${esc(p.name)}" loading="lazy"></a>
      <div class="mini-info"><p><a href="${productUrl(p)}">${esc(p.name)}</a></p><strong>${priceHTML(p)}</strong><span class="stars">${stars(p.rating)}</span></div>
      <button class="mini-cart add-cart-btn" aria-label="Add to cart" ${p.stock ? '' : 'disabled'}><i class="bi bi-bag"></i></button></div>`;
  }
  function featured(p) {
    const on = Wish.has(p.id);
    return `<div class="featured-card" data-id="${p.id}"><div class="featured-image">${p.stock <= 0 ? '<span class="featured-badge oos">Out of Stock</span>' : p.badge ? `<span class="featured-badge">${esc(p.badge)}</span>` : ''}
      <a href="${productUrl(p)}"><img src="${imgSrc(p)}" alt="${esc(p.name)}" loading="lazy"></a>
      <div class="featured-hover-actions"><button type="button" class="wishlist-btn ${on ? 'active' : ''}" aria-label="Wishlist"><i class="bi ${on ? 'bi-heart-fill' : 'bi-heart'}"></i></button><button type="button" class="quick-view-btn" aria-label="Quick view"><i class="bi bi-eye"></i></button></div></div>
      <div class="featured-info"><h4><a href="${productUrl(p)}">${esc(p.name)}</a></h4><div class="featured-price">${money(p.price)}${p.oldPrice ? `<span class="featured-old-price">${money(p.oldPrice)}</span>` : ''}</div>
      <div class="featured-bottom"><div class="featured-stars">${stars(p.rating)}</div><button type="button" class="featured-cart-btn add-cart-btn" aria-label="Add to cart" ${p.stock ? '' : 'disabled'}><i class="bi bi-bag"></i></button></div></div></div>`;
  }

  let qvProduct = null, qvQty = 1;
  function openQuickView(p) {
    const m = $('#productModal'); if (!m) return;
    qvProduct = p; qvQty = 1;
    $('#modalProductImage').src = imgSrc(p); $('#modalProductImage').alt = p.name;
    $('#modalProductName').textContent = p.name; $('#modalCategory').textContent = catLabel(p.category);
    $('#modalProductPrice').innerHTML = priceHTML(p); $('#modalStars').innerHTML = stars(p.rating);
    $('#quantityValue').textContent = 1; $('#modalDetails').href = productUrl(p);
    $('#modalAddCart').disabled = p.stock <= 0; $('#modalBuyNow').disabled = p.stock <= 0;
    const on = Wish.has(p.id); $('#modalWishlist').classList.toggle('active', on); $('#modalWishlist').innerHTML = `<i class="bi ${on ? 'bi-heart-fill' : 'bi-heart'}"></i>`;
    m.classList.add('active'); m.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll');
  }
  function closeQuickView() { const m = $('#productModal'); if (m?.classList.contains('active')) { m.classList.remove('active'); m.setAttribute('aria-hidden', 'true'); document.body.classList.remove('no-scroll'); } }
  function bindProducts() {
    $('#closeProductModal')?.addEventListener('click', closeQuickView);
    $('#productModal')?.addEventListener('click', e => { if (e.target.id === 'productModal') closeQuickView(); });
    $('#quantityPlus')?.addEventListener('click', () => { if (qvQty < qvProduct.stock) $('#quantityValue').textContent = ++qvQty; });
    $('#quantityMinus')?.addEventListener('click', () => { if (qvQty > 1) $('#quantityValue').textContent = --qvQty; });
    $('#modalAddCart')?.addEventListener('click', e => { Cart.add(qvProduct.id, qvQty, e.currentTarget); closeQuickView(); });
    $('#modalBuyNow')?.addEventListener('click', () => { Cart.add(qvProduct.id, qvQty); closeQuickView(); location.href = 'checkout.html'; });
    $('#modalWishlist')?.addEventListener('click', () => { Wish.toggle(qvProduct.id); const on = Wish.has(qvProduct.id); $('#modalWishlist').classList.toggle('active', on); $('#modalWishlist').innerHTML = `<i class="bi ${on ? 'bi-heart-fill' : 'bi-heart'}"></i>`; });

    document.addEventListener('click', e => {
      const host = e.target.closest('.product-card, .featured-card, .mini-product'); if (!host) return;
      const p = byId(host.dataset.id); if (!p) return;
      if (e.target.closest('.wishlist-btn')) { e.preventDefault(); const b = e.target.closest('.wishlist-btn'); Wish.toggle(p.id); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 400); return; }
      if (e.target.closest('.quick-view-btn')) { e.preventDefault(); openQuickView(p); return; }
      const q = host.querySelector('.card-qty b'), step = e.target.closest('[data-q]');
      if (step && q) { q.textContent = Math.max(1, Math.min(p.stock, +q.textContent + +step.dataset.q)); return; }
      if (e.target.closest('.add-cart-btn')) { e.preventDefault(); Cart.add(p.id, q ? +q.textContent : 1, e.target.closest('.add-cart-btn')); return; }
      if (!e.target.closest('a, button')) location.href = productUrl(p);
    });
  }

  /* =========================================================
     NEWSLETTER (footer + popup) & small helpers
  ========================================================= */
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim());
  function subscribe(email) {
    const list = store.get('newsletter', []);
    if (!list.includes(email.toLowerCase())) { list.push(email.toLowerCase()); store.set('newsletter', list); }
  }
  function bindNewsletter() {
    $$('.newsletter-form').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault(); const i = $('input', f);
      if (!validEmail(i.value)) { i.classList.add('shake'); setTimeout(() => i.classList.remove('shake'), 500); toast('Please enter a valid email address', 'error'); return; }
      subscribe(i.value); i.value = ''; toast('Thanks for subscribing! 🎉');
    }));
    const pop = $('#nlPopup'); if (!pop) return;
    const close = () => { if ($('#nlDontShow').checked) store.set('nlHide', true); pop.classList.remove('open'); pop.setAttribute('aria-hidden', 'true'); };
    $('#nlPopupClose').addEventListener('click', close);
    pop.addEventListener('click', e => { if (e.target === pop) close(); });
    $('#nlPopupForm').addEventListener('submit', e => {
      e.preventDefault(); const i = $('input', e.target);
      if (!validEmail(i.value)) { i.classList.add('shake'); setTimeout(() => i.classList.remove('shake'), 500); return; }
      subscribe(i.value); store.set('nlHide', true); pop.classList.remove('open'); toast('Subscribed! Use code ECO10 for 10% off');
    });
    let seen = false; try { seen = !!sessionStorage.getItem('eb_nlSeen'); } catch (e) { }
    if (IS_HOME && !store.get('nlHide', false) && !seen) {
      const onScroll = () => { if (scrollY + innerHeight < document.documentElement.scrollHeight * 0.6) return; removeEventListener('scroll', onScroll); pop.classList.add('open'); pop.setAttribute('aria-hidden', 'false'); try { sessionStorage.setItem('eb_nlSeen', '1'); } catch (e) { } };
      addEventListener('scroll', onScroll, { passive: true });
    }
  }

  /* ---------- reveal on scroll, counters, carousels ---------- */
  function initReveal(root = document) {
    const els = $$('[data-reveal], .reveal', root).filter(e => !e.dataset.revealBound);
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('show', 'in')); return; }
    const io = new IntersectionObserver((entries, o) => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('show', 'in'); o.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => {
      e.dataset.revealBound = 1;
      const d = e.dataset.delay; if (d) e.style.transitionDelay = d + 'ms';
      io.observe(e);
    });
  }
  function initCounters(root = document) {
    const els = $$('[data-count]', root); if (!els.length) return;
    const io = new IntersectionObserver((entries, o) => entries.forEach(en => {
      if (!en.isIntersecting) return; o.unobserve(en.target);
      const el = en.target, end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '', dur = 1600, t0 = performance.now();
      const tick = now => { const k = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = v + suffix; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: .4 });
    els.forEach(e => io.observe(e));
  }
  function carousel(root) {
    const track = $('.car-track', root); if (!track || root.dataset.carBound) return; root.dataset.carBound = 1;
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 250) + parseFloat(getComputedStyle(track).columnGap || 16);
    $$('[data-car="prev"]', root).forEach(b => b.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' })));
    $$('[data-car="next"]', root).forEach(b => b.addEventListener('click', () => {
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) track.scrollTo({ left: 0, behavior: 'smooth' }); else track.scrollBy({ left: step(), behavior: 'smooth' });
    }));
    if (root.dataset.auto) setInterval(() => { if (!root.matches(':hover')) $('[data-car="next"]', root)?.click(); }, +root.dataset.auto);
  }
  function initCarousels(root = document) { $$('.carousel', root).forEach(carousel); }

  /* ripple on buttons */
  function bindRipple() {
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest('.green-button, .shop-button, .deal-shop-button, .btn-eco, .modal-add-cart, .modal-buy-now, .newsletter-form button, .nl-popup-form button');
      if (!b) return; const r = b.getBoundingClientRect(), s = document.createElement('span');
      s.className = 'ripple'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px'; b.appendChild(s); setTimeout(() => s.remove(), 650);
    });
  }

  /* fallback for missing images */
  const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#edf4ef"/><g fill="none" stroke="#00b207" stroke-width="3" stroke-linecap="round"><path d="M60 88V54"/><path d="M60 62c-14 0-24-8-26-22 14 0 25 8 26 22z"/><path d="M60 54c0-14 9-24 24-26 0 15-9 25-24 26z"/></g></svg>');
  document.addEventListener('error', e => {
    const im = e.target; if (!(im instanceof HTMLImageElement) || im.dataset.fb) return;
    if (/themealdb\.com.*-(Medium|Small)\.png$/.test(im.src)) { im.src = im.src.replace(/-(Medium|Small)\.png$/, '.png'); return; } /* try full-size photo */
    im.dataset.fb = 1;
    if (im.dataset.fallback) im.src = im.dataset.fallback; else im.src = PLACEHOLDER;
  }, true);

  /* i18n for placeholders */
  function applyLang() {
    if (settings.lang !== 'Bangla') return;
    $$('[data-i18n-ph]').forEach(e => { const v = t(e.dataset.i18nPh); if (v) e.placeholder = v; });
    $$('.category-btn,[data-bn]').forEach(() => { });
  }

  /* pagination helper */
  function pagination(total, current, onGo, host) {
    if (!host) return; if (total <= 1) { host.innerHTML = ''; return; }
    const nums = []; const add = n => nums.push(n);
    for (let i = 1; i <= total; i++) { if (i === 1 || i === total || Math.abs(i - current) <= 1 || (current <= 3 && i <= 4) || (current >= total - 2 && i >= total - 3)) add(i); else if (nums[nums.length - 1] !== '…') add('…'); }
    host.innerHTML = `<button class="pg-btn" data-go="${current - 1}" ${current === 1 ? 'disabled' : ''} aria-label="Previous"><i class="bi bi-chevron-left"></i></button>` +
      nums.map(n => n === '…' ? '<span class="pg-dots">…</span>' : `<button class="pg-btn ${n === current ? 'active' : ''}" data-go="${n}">${n}</button>`).join('') +
      `<button class="pg-btn" data-go="${current + 1}" ${current === total ? 'disabled' : ''} aria-label="Next"><i class="bi bi-chevron-right"></i></button>`;
    host.onclick = e => { const b = e.target.closest('[data-go]'); if (b && !b.disabled) onGo(+b.dataset.go); };
  }

  /* validation helpers shared by forms */
  const V = {
    email: validEmail,
    phone: v => /^[\d\s()+\-.]{7,20}$/.test((v || '').trim()),
    zip: v => /^[A-Za-z0-9\- ]{3,10}$/.test((v || '').trim()),
    err(input, msg) {
      const wrap = input.closest('.field') || input.parentElement; wrap.classList.add('has-error');
      let m = wrap.querySelector('.err-msg'); if (!m) { m = document.createElement('small'); m.className = 'err-msg'; wrap.appendChild(m); } m.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
    },
    clear(form) { $$('.has-error', form).forEach(w => w.classList.remove('has-error')); $$('[aria-invalid]', form).forEach(i => i.removeAttribute('aria-invalid')); },
    req(form, names) {
      let first = null;
      names.forEach(n => { const i = form.elements[n]; if (i && !String(i.value).trim()) { V.err(i, 'This field is required'); first = first || i; } });
      return first;
    }
  };
  document.addEventListener('input', e => { const w = e.target.closest('.has-error'); if (w) { w.classList.remove('has-error'); e.target.removeAttribute('aria-invalid'); } });
  /* password eye toggles */
  document.addEventListener('click', e => {
    const b = e.target.closest('.pw-eye'); if (!b) return; const i = b.parentElement.querySelector('input');
    const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = `<i class="bi ${show ? 'bi-eye-slash' : 'bi-eye'}"></i>`;
  });

  /* =========================================================
     BOOT
  ========================================================= */
  mountLayout();
  bindLayout(); bindProducts(); bindNewsletter(); bindRipple(); applyLang();
  renderAccountLinks();
  document.addEventListener('eb:cart', refreshCart);
  document.addEventListener('eb:wishlist', refreshWish);
  refreshCart(); refreshWish();
  initReveal(); initCounters(); initCarousels();
  const hideLoader = () => { const l = $('#pageLoader'); if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 600); } body.classList.add('loaded'); };
  if (document.readyState === 'complete') hideLoader(); else { addEventListener('load', hideLoader); setTimeout(hideLoader, 1800); }

  /* ---------- public API ---------- */
  Object.assign(EB, { $, $$, esc, store, settings, money, t, products, byId, photoSrc, imgSrc, productUrl, stars, catLabel, toast, Cart, Wish, Auth, Orders, STEPS, fmtDate, card, mini, featured, openQuickView, openDrawer, closeOverlays, initReveal, initCounters, initCarousels, carousel, pagination, V, validEmail, subscribe, refreshWish, renderAccountLinks });
})();
