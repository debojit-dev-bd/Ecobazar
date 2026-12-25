/* =========================================================
   EcoBazar page scripts – runs the block that matches <body data-page="…">
========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, money, products, byId, imgSrc, productUrl, stars, card, mini, toast, Cart, Wish, Auth, Orders, store, V, fmtDate, catLabel, pagination } = EB;
  const PAGE = document.body.dataset.page;
  const qs = new URLSearchParams(location.search);
  const P = {};
  /* form wrapper: f.fieldName -> f.elements.fieldName (works in every browser, no legacy named access needed) */
  const F = form => form && new Proxy(form, { get(t, k) { if (typeof k === 'string' && t.elements && t.elements[k] && !(k in {})) return t.elements[k]; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; } });
  const dmy = d => { const x = new Date(d); return `${x.getDate()} ${x.toLocaleString('en-US', { month: 'short' })}, ${x.getFullYear()}`; };
  const avatarOf = u => (u && u.avatar) || './Images/user-avatar.jpg';
  const pct = p => p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const stockTag = p => p.stock > 0 ? '<span class="stock in">In Stock</span>' : '<span class="stock out">Out of Stock</span>';
  const statusCls = s => s === 'Completed' ? 'st-done' : s === 'On the way' ? 'st-way' : 'st-proc';

  /* =========================================================
     SHOP (sidebar layout + top-filter layout share one engine)
  ========================================================= */
  function shopEngine() {
    const root = $('#shopApp'); if (!root) return;
    const MAXP = 35;
    const st = { cat: qs.get('cat') || '', q: (qs.get('q') || '').trim(), min: 0, max: MAXP, ratings: new Set(), tags: new Set(qs.get('tag') ? [qs.get('tag')] : []), sort: 'latest', per: +root.dataset.per || 12, page: 1 };
    const grid = $('#shopGrid'), count = $('#resultCount'), pager = $('#shopPager'), chips = $('#activeChips');

    const filtered = () => {
      let l = products.filter(p =>
        (!st.cat || p.category === st.cat) &&
        (!st.q || (p.name + ' ' + p.category + ' ' + p.tags.join(' ')).toLowerCase().includes(st.q.toLowerCase())) &&
        p.price >= st.min && p.price <= st.max &&
        (!st.ratings.size || p.rating >= Math.min(...st.ratings)) &&
        (![...st.tags].length || [...st.tags].every(t => p.tags.map(x => x.toLowerCase()).includes(t.toLowerCase()))));
      const s = st.sort;
      if (s === 'low') l.sort((a, b) => a.price - b.price); else if (s === 'high') l.sort((a, b) => b.price - a.price);
      else if (s === 'name') l.sort((a, b) => a.name.localeCompare(b.name)); else if (s === 'rating') l.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      else if (s === 'popular') l.sort((a, b) => b.reviews - a.reviews); else l.sort((a, b) => b.id - a.id);
      return l;
    };
    const drawChips = () => {
      if (!chips) return;
      const c = [];
      if (st.cat) c.push(['cat', catLabel(st.cat)]);
      if (st.q) c.push(['q', `“${st.q}”`]);
      if (st.min > 0 || st.max < MAXP) c.push(['price', `Min $${st.min} - Max $${st.max}`]);
      st.ratings.forEach(r => c.push(['rating:' + r, `${r}.0 & up`]));
      st.tags.forEach(t => c.push(['tag:' + t, t]));
      chips.innerHTML = `<span class="ac-label">Active Filters:</span>` + (c.length ? c.map(([k, l]) => `<span class="chip">${esc(l)} <button data-rm="${esc(k)}" aria-label="Remove filter"><i class="bi bi-x"></i></button></span>`).join('') + `<button class="clear-all" data-rm="all">Clear all</button>` : '<span class="muted">None</span>');
    };
    const sync = () => {
      $$('#fCats input').forEach(i => i.checked = i.value === st.cat);
      $$('#fRatings input').forEach(i => i.checked = st.ratings.has(+i.value));
      $$('#fTags button').forEach(b => b.classList.toggle('on', st.tags.has(b.dataset.tag)));
      const a = $('#pMin'), b = $('#pMax'); if (a) { a.value = st.min; b.value = st.max; paintRange(); }
      const sc = $('#selCat'); if (sc) sc.value = st.cat;
      const sr = $('#selRating'); if (sr) sr.value = [...st.ratings][0] || '';
      const sp = $('#selPrice'); if (sp) sp.value = (st.min + '-' + st.max) in PRICE_OPTS ? st.min + '-' + st.max : '';
      const ss = $('#shopSort'); if (ss) ss.value = st.sort;
    };
    const render = () => {
      const l = filtered(), pages = Math.max(1, Math.ceil(l.length / st.per));
      st.page = Math.min(st.page, pages);
      const slice = l.slice((st.page - 1) * st.per, st.page * st.per);
      grid.innerHTML = slice.length ? slice.map((p, i) => card(p, i * 40)).join('') : `<div class="no-results"><i class="bi bi-search"></i><h4>No products found</h4><p>Try changing or clearing your filters.</p><button class="green-button" data-rm="all">Clear filters</button></div>`;
      count.innerHTML = `<b>${l.length.toLocaleString()}</b> Results Found`;
      pagination(pages, st.page, n => { st.page = n; render(); $('#shopTop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, pager);
      drawChips(); sync();
      const u = new URL(location.href); st.cat ? u.searchParams.set('cat', st.cat) : u.searchParams.delete('cat'); st.q ? u.searchParams.set('q', st.q) : u.searchParams.delete('q');
      try { history.replaceState(null, '', u); } catch (e) { /* file:// pages can't rewrite the URL */ }
      const t = $('#shopTitle'); if (t) t.textContent = st.cat ? catLabel(st.cat) : st.q ? 'Search results' : 'All Products';
      const bc = $('#bcCurrent'); if (bc) bc.textContent = st.cat ? catLabel(st.cat) : st.q ? 'Search' : 'All Products';
    };
    const reset = () => { st.cat = ''; st.q = ''; st.min = 0; st.max = MAXP; st.ratings.clear(); st.tags.clear(); st.page = 1; };
    const change = fn => { fn(); st.page = 1; render(); };

    /* sidebar widgets */
    const cats = $('#fCats');
    if (cats) cats.innerHTML = `<label class="radio"><input type="radio" name="fcat" value="" ${!st.cat ? 'checked' : ''}><span>All Products</span><em>(${products.length})</em></label>` +
      EB.categories.map(c => `<label class="radio"><input type="radio" name="fcat" value="${c.key}"><span>${c.label}</span><em>(${products.filter(p => p.category === c.key).length})</em></label>`).join('');
    cats?.addEventListener('change', e => change(() => st.cat = e.target.value));
    const rt = $('#fRatings');
    if (rt) rt.innerHTML = [5, 4, 3, 2, 1].map(r => `<label class="check"><input type="checkbox" value="${r}"><span class="stars">${stars(r)}</span><span>${r}.0${r < 5 ? ' & up' : ''}</span></label>`).join('');
    rt?.addEventListener('change', e => change(() => { e.target.checked ? st.ratings.add(+e.target.value) : st.ratings.delete(+e.target.value); }));
    const tg = $('#fTags');
    if (tg) tg.innerHTML = EB.shopTags.map(t => `<button type="button" data-tag="${t}">${t}</button>`).join('');
    tg?.addEventListener('click', e => { const b = e.target.closest('[data-tag]'); if (b) change(() => st.tags.has(b.dataset.tag) ? st.tags.delete(b.dataset.tag) : st.tags.add(b.dataset.tag)); });
    /* dual range */
    const a = $('#pMin'), b = $('#pMax');
    function paintRange() {
      if (!a) return; const lo = +a.value / MAXP * 100, hi = +b.value / MAXP * 100;
      $('.range-fill').style.left = lo + '%'; $('.range-fill').style.width = (hi - lo) + '%';
      $('#priceLabel').innerHTML = `Price: <b>$${a.value} — $${b.value}</b>`;
    }
    if (a) {
      const upd = which => () => { if (+a.value > +b.value) { which === 'a' ? a.value = b.value : b.value = a.value; } paintRange(); };
      a.addEventListener('input', upd('a')); b.addEventListener('input', upd('b'));
      [a, b].forEach(i => i.addEventListener('change', () => change(() => { st.min = +a.value; st.max = +b.value; })));
    }
    /* sale products + promo */
    const sale = $('#saleProducts'); if (sale) sale.innerHTML = products.filter(p => p.oldPrice).slice(0, 3).map(mini).join('');
    /* top-filter selects */
    const PRICE_OPTS = { '0-35': 'Any price', '0-10': 'Under $10', '10-15': '$10 – $15', '15-20': '$15 – $20', '20-35': 'Over $20' };
    const sc = $('#selCat'); if (sc) { sc.innerHTML = '<option value="">Select Category</option>' + EB.categories.map(c => `<option value="${c.key}">${c.label}</option>`).join(''); sc.addEventListener('change', () => change(() => st.cat = sc.value)); }
    const sp = $('#selPrice'); if (sp) { sp.innerHTML = '<option value="">Select Price</option>' + Object.entries(PRICE_OPTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join(''); sp.addEventListener('change', () => change(() => { const [lo, hi] = (sp.value || '0-35').split('-').map(Number); st.min = lo; st.max = hi; })); }
    const sr = $('#selRating'); if (sr) { sr.innerHTML = '<option value="">Select Rating</option>' + [5, 4, 3, 2].map(r => `<option value="${r}">${r}.0 & up</option>`).join(''); sr.addEventListener('change', () => change(() => { st.ratings.clear(); if (sr.value) st.ratings.add(+sr.value); })); }
    const sh = $('#selShow'); if (sh) { sh.addEventListener('change', () => { st.per = +sh.value; st.page = 1; render(); }); st.per = +sh.value || st.per; }
    $('#shopSort')?.addEventListener('change', e => { st.sort = e.target.value; render(); });
    /* chips / clear */
    root.addEventListener('click', e => {
      const r = e.target.closest('[data-rm]'); if (!r) return; const k = r.dataset.rm;
      change(() => {
        if (k === 'all') reset(); else if (k === 'cat') st.cat = ''; else if (k === 'q') st.q = ''; else if (k === 'price') { st.min = 0; st.max = MAXP; }
        else if (k.startsWith('rating:')) st.ratings.delete(+k.split(':')[1]); else if (k.startsWith('tag:')) st.tags.delete(k.slice(4));
      });
    });
    /* mobile filter drawer */
    const panel = $('#filterPanel'), bd = $('#filterBackdrop');
    const toggle = on => { panel?.classList.toggle('open', on); bd?.classList.toggle('open', on); document.body.classList.toggle('no-scroll', on); };
    $$('[data-filter-toggle]').forEach(b => b.addEventListener('click', () => toggle(!panel.classList.contains('open'))));
    bd?.addEventListener('click', () => toggle(false)); $('#filterClose')?.addEventListener('click', () => toggle(false)); $('#filterApply')?.addEventListener('click', () => toggle(false));
    document.addEventListener('eb:wishlist', render);
    render();
  }
  P.shop = P.shop2 = shopEngine;

  /* =========================================================
     PRODUCT DETAIL
  ========================================================= */
  P.product = () => {
    const p = byId(qs.get('id')) || products[0];
    document.title = `${p.name} | EcoBazar`;
    $('#bcCat').textContent = catLabel(p.category); $('#bcCat').href = `shop.html?cat=${p.category}`; $('#bcName').textContent = p.name;
    $('#pdName').textContent = p.name; $('#pdStock').outerHTML = stockTag(p).replace('class="stock', 'id="pdStock" class="stock');
    const revs = store.get('reviews_' + p.id, []).concat(EB.reviews.slice(0, 4));
    $('#pdStars').innerHTML = stars(p.rating); $('#pdReviews').textContent = `${p.reviews} Review${p.reviews === 1 ? '' : 's'}`; $('#pdSku').textContent = p.sku;
    $('#pdPrice').innerHTML = `${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ''}<span class="now">${money(p.price)}</span>${p.oldPrice ? `<span class="off">${pct(p)}% Off</span>` : ''}`;
    $('#pdDesc').textContent = p.desc;
    $('#pdCat').textContent = catLabel(p.category);
    $('#pdTags').innerHTML = p.tags.map(t => `<a href="shop.html?tag=${encodeURIComponent(t)}">${t}</a>`).join(' ');
    /* gallery */
    const main = $('#mainImg'), thumbs = $('#thumbs'), wrap = $('.pd-main');
    thumbs.innerHTML = p.gallery.map((g, i) => { const local = `./Images/Products/${g}`; const alt = i && !EB.photos[g]; const online = EB.photos[g] || (i ? imgSrc(p) : local); return `<button class="thumb ${i === 0 ? 'on' : ''} ${alt ? 'alt v' + i : ''}" data-i="${i}"><img src="${online}" data-fallback="${imgSrc(p)}" onerror="if(this.src!==this.dataset.fallback){this.src=this.dataset.fallback}else{this.onerror=null}" alt="${esc(p.name)} view ${i + 1}"></button>`; }).join('');
    let cur = 0;
    const setImg = i => { cur = (i + p.gallery.length) % p.gallery.length; const src = $$('.thumb img', thumbs)[cur].src; const t = $$('.thumb', thumbs)[cur]; wrap.dataset.view = t.classList.contains('alt') ? cur : 0; main.classList.add('swap'); setTimeout(() => { main.src = src; main.classList.remove('swap'); }, 160); $$('.thumb', thumbs).forEach((t, k) => t.classList.toggle('on', k === cur)); };
    main.src = imgSrc(p); main.alt = p.name;
    thumbs.addEventListener('click', e => { const b = e.target.closest('.thumb'); if (b) setImg(+b.dataset.i); });
    $('#thumbUp').addEventListener('click', () => setImg(cur - 1)); $('#thumbDown').addEventListener('click', () => setImg(cur + 1));
    /* quantity / cart / wishlist */
    let qty = 1; const qv = $('#pdQty'), max = Math.max(1, p.stock);
    const upd = () => qv.textContent = qty;
    $('#pdPlus').addEventListener('click', () => { if (qty < max) { qty++; upd(); } else toast(`Only ${p.stock} in stock`, 'error'); });
    $('#pdMinus').addEventListener('click', () => { if (qty > 1) { qty--; upd(); } });
    $$('#pdAdd, #stickyAdd').forEach(b => { b.disabled = p.stock <= 0; b.addEventListener('click', () => Cart.add(p.id, qty, b)); });
    $('#stickyPrice').textContent = money(p.price);
    const wb = $('#pdWish'); const wsync = () => { const on = Wish.has(p.id); wb.classList.toggle('active', on); wb.innerHTML = `<i class="bi ${on ? 'bi-heart-fill' : 'bi-heart'}"></i>`; };
    wb.addEventListener('click', () => Wish.toggle(p.id)); document.addEventListener('eb:wishlist', wsync); wsync();
    /* share */
    const url = location.href;
    $('#shareFb').href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    $('#shareTw').href = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.name)}`;
    $('#sharePin').href = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(p.name)}`;
    $('#shareCopy').addEventListener('click', e => { e.preventDefault(); navigator.clipboard?.writeText(url).then(() => toast('Link copied to clipboard'), () => toast('Could not copy link', 'error')); });
    /* additional info */
    $('#addInfo').innerHTML = [['Weight', p.weight], ['Color', p.color], ['Type', p.type], ['Category', catLabel(p.category)], ['Stock Status', `Available <span class="muted">(${p.stock.toLocaleString()})</span>`], ['Tags', p.tags.map(t => `<a href="shop.html?tag=${encodeURIComponent(t)}">${t}</a>`).join(', ')]].map(([k, v]) => `<div><dt>${k}:</dt><dd>${v}</dd></div>`).join('');
    /* tabs */
    const tabs = $$('.pd-tab'), panes = $$('.pd-pane'), bar = $('.tab-bar');
    const openTab = n => { tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === n)); panes.forEach(x => x.classList.toggle('active', x.id === 'tab-' + n)); const a = $('.pd-tab.active'); bar.style.width = a.offsetWidth + 'px'; bar.style.left = a.offsetLeft + 'px'; };
    tabs.forEach(t => t.addEventListener('click', () => openTab(t.dataset.tab))); openTab(location.hash === '#reviews' ? 'feedback' : 'desc'); addEventListener('resize', () => openTab($('.pd-tab.active').dataset.tab));
    /* reviews */
    let shown = 4; const all = () => store.get('reviews_' + p.id, []).concat(EB.reviews);
    const drawRev = () => {
      const l = all();
      $('#reviewList').innerHTML = l.slice(0, shown).map(r => `<div class="review"><img class="rv-av" src="${r.img ? './Images/customers/' + r.img : ''}" alt="" ${r.img ? '' : 'hidden'} onerror="this.hidden=true"><span class="rv-ph" ${r.img ? 'hidden' : ''}><i class="bi bi-person-fill"></i></span>
        <div class="rv-main"><div class="rv-head"><div><b>${esc(r.name)}</b><div class="stars">${stars(r.rating)}</div></div><span class="rv-when">${esc(r.when)}</span></div><p>${esc(r.text)}</p></div></div>`).join('');
      $('#loadMoreRev').style.display = shown < l.length ? 'inline-flex' : 'none';
    };
    $('#loadMoreRev').addEventListener('click', () => { shown += 3; drawRev(); }); drawRev();
    let rate = 5; const rs = $('#rateStars');
    rs.innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-r="${n}" aria-label="${n} stars"><i class="bi bi-star-fill"></i></button>`).join('');
    const paint = n => $$('button', rs).forEach((b, i) => b.classList.toggle('on', i < n)); paint(rate);
    rs.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) { rate = +b.dataset.r; paint(rate); } });
    const rf = F($('#reviewForm'));
    rf.addEventListener('submit', e => {
      e.preventDefault(); const f = rf; V.clear(f);
      const bad = V.req(f, ['name', 'text']); if (bad) { bad.focus(); return; }
      const l = store.get('reviews_' + p.id, []); l.unshift({ name: f.name.value.trim(), rating: rate, when: 'Just now', text: f.text.value.trim(), img: '' }); store.set('reviews_' + p.id, l);
      f.reset(); shown = Math.max(shown, 4); drawRev(); toast('Thank you for your review!');
    });
    const u = Auth.user(); if (u) rf.name.value = Auth.name(u);
    /* related */
    const rel = products.filter(x => x.id !== p.id && x.category === p.category).concat(products.filter(x => x.category !== p.category)).slice(0, 4);
    const draw = () => $('#relatedGrid').innerHTML = rel.map((x, i) => card(x, i * 70)).join(''); draw(); document.addEventListener('eb:wishlist', draw);
  };

  /* =========================================================
     WISHLIST PAGE
  ========================================================= */
  P.wishlist = () => {
    const host = $('#wishTable');
    const draw = () => {
      const l = Wish.items();
      if (!l.length) { host.innerHTML = `<div class="empty-state"><i class="bi bi-heart"></i><h3>Your wishlist is empty</h3><p>Tap the heart on any product to save it here.</p><a class="green-button" href="shop.html">Browse products</a></div>`; return; }
      host.innerHTML = `<div class="tbl-wrap"><table class="eco-table wish"><thead><tr><th>Product</th><th>Price</th><th>Stock Status</th><th></th></tr></thead><tbody>` +
        l.map(p => `<tr data-id="${p.id}"><td data-l="Product"><a class="cell-prod" href="${productUrl(p)}"><img src="${imgSrc(p)}" alt=""><span>${esc(p.name)}</span></a></td>
        <td data-l="Price"><b>${money(p.price)}</b>${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ''}</td><td data-l="Stock">${stockTag(p)}</td>
        <td class="actions"><button class="pill-btn" data-add ${p.stock ? '' : 'disabled'}>Add to Cart</button><button class="x-btn" data-del aria-label="Remove"><i class="bi bi-x"></i></button></td></tr>`).join('') +
        `</tbody></table></div><div class="tbl-foot"><span>Share:</span><a class="soc on" href="#"><i class="bi bi-facebook"></i></a><a class="soc" href="#"><i class="bi bi-twitter"></i></a><a class="soc" href="#"><i class="bi bi-pinterest"></i></a><a class="soc" href="#"><i class="bi bi-instagram"></i></a>
        <button class="pill-btn ghost ms-auto" id="addAllWish">Add all to cart</button></div>`;
    };
    host.addEventListener('click', e => {
      const tr = e.target.closest('tr[data-id]');
      if (e.target.closest('[data-del]') && tr) { tr.classList.add('row-out'); setTimeout(() => Wish.remove(tr.dataset.id), 280); }
      else if (e.target.closest('[data-add]') && tr) Cart.add(+tr.dataset.id, 1, tr);
      else if (e.target.closest('#addAllWish')) { let n = 0; Wish.items().forEach(p => { if (p.stock) { Cart.add(p.id, 1); n++; } }); if (n) toast(`${n} items added to cart`); }
      else if (e.target.closest('.soc')) e.preventDefault();
    });
    document.addEventListener('eb:wishlist', draw); draw();
  };

  /* =========================================================
     CART PAGE
  ========================================================= */
  P.cart = () => {
    const host = $('#cartApp');
    const draw = () => {
      const items = Cart.items();
      if (!items.length) { host.innerHTML = `<div class="empty-state wide"><i class="bi bi-bag"></i><h3>Your cart is empty</h3><p>Looks like you haven't added anything to your cart yet.</p><a class="green-button" href="shop.html">Start shopping</a></div>`; return; }
      const coupon = Cart.coupon();
      host.innerHTML = `
      <div class="cart-layout">
        <div>
          <div class="box"><div class="tbl-wrap"><table class="eco-table cart"><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead><tbody>
          ${items.map(i => `<tr data-id="${i.p.id}"><td data-l="Product"><a class="cell-prod" href="${productUrl(i.p)}"><img src="${imgSrc(i.p)}" alt=""><span>${esc(i.p.name)}</span></a></td>
            <td data-l="Price">${money(i.p.price)}</td>
            <td data-l="Quantity"><div class="qty"><button data-dec aria-label="Decrease"><i class="bi bi-dash"></i></button><input type="number" min="1" max="${i.p.stock}" value="${i.qty}" aria-label="Quantity"><button data-inc aria-label="Increase"><i class="bi bi-plus"></i></button></div></td>
            <td data-l="Subtotal"><b>${money(i.p.price * i.qty)}</b></td><td><button class="x-btn" data-del aria-label="Remove"><i class="bi bi-x"></i></button></td></tr>`).join('')}
          </tbody></table></div>
          <div class="tbl-actions"><a class="pill-btn ghost" href="shop.html">Return to shop</a><button class="pill-btn ghost" id="updateCart">Update Cart</button></div></div>
          <form class="box coupon-box" id="couponForm"><h4>Coupon Code</h4><div class="coupon-row"><input type="text" id="couponInput" placeholder="Enter code" value="${coupon}" aria-label="Coupon code"><button class="pill-btn dark" type="submit">${coupon ? 'Remove' : 'Apply Coupon'}</button></div>
          <small class="coupon-hint">${coupon ? `<i class="bi bi-check-circle-fill"></i> ${EB.coupons[coupon].label}` : 'Try: ECO10, FRESH20 or WELCOME5'}</small></form>
        </div>
        <aside class="box cart-total"><h4>Cart Total</h4>
          <div class="row-l"><span>Subtotal:</span><b>${money(Cart.subtotal())}</b></div>
          ${Cart.discount() ? `<div class="row-l disc"><span>Discount (${coupon}):</span><b>−${money(Cart.discount())}</b></div>` : ''}
          <div class="row-l"><span>Shipping:</span><b>Free</b></div>
          <div class="row-l total"><span>Total:</span><b>${money(Cart.total())}</b></div>
          <a class="green-button w-100 big" href="checkout.html">Proceed to checkout</a></aside>
      </div>`;
    };
    host.addEventListener('click', e => {
      const tr = e.target.closest('tr[data-id]'), id = tr && +tr.dataset.id;
      if (tr && e.target.closest('[data-del]')) { tr.classList.add('row-out'); setTimeout(() => Cart.remove(id), 260); }
      else if (tr && e.target.closest('[data-inc]')) Cart.setQty(id, (Cart.items().find(i => i.p.id === id).qty) + 1);
      else if (tr && e.target.closest('[data-dec]')) Cart.setQty(id, (Cart.items().find(i => i.p.id === id).qty) - 1);
      else if (e.target.closest('#updateCart')) { draw(); toast('Cart updated'); }
    });
    host.addEventListener('change', e => { const tr = e.target.closest('tr[data-id]'); if (tr && e.target.type === 'number') Cart.setQty(+tr.dataset.id, Math.max(1, parseInt(e.target.value) || 1)); });
    host.addEventListener('submit', e => {
      if (e.target.id !== 'couponForm') return; e.preventDefault();
      if (Cart.coupon()) { Cart.removeCoupon(); toast('Coupon removed'); return; }
      const r = Cart.applyCoupon($('#couponInput').value); toast(r.msg, r.ok ? 'ok' : 'error');
    });
    document.addEventListener('eb:cart', draw); draw();
  };

  /* =========================================================
     CHECKOUT
  ========================================================= */
  const countryOpts = sel => '<option value="">Select</option>' + Object.keys(EB.countries).map(c => `<option ${c === sel ? 'selected' : ''}>${c}</option>`).join('');
  const stateOpts = (c, sel) => '<option value="">Selects</option>' + (EB.countries[c] || []).map(s => `<option ${s === sel ? 'selected' : ''}>${s}</option>`).join('');
  const luhn = n => { let s = 0, d = false; for (let i = n.length - 1; i >= 0; i--) { let x = +n[i]; if (d) { x *= 2; if (x > 9) x -= 9; } s += x; d = !d; } return n.length >= 13 && s % 10 === 0; };

  P.checkout = () => {
    const f = F($('#checkoutForm')), u = Auth.user(), b = (u && u.billing) || {};
    if (!Cart.items().length) { $('#checkoutApp').innerHTML = `<div class="empty-state wide"><i class="bi bi-bag"></i><h3>Your cart is empty</h3><p>Add some products before checking out.</p><a class="green-button" href="shop.html">Start shopping</a></div>`; return; }
    f.bcountry.innerHTML = countryOpts(b.country); f.bstate.innerHTML = stateOpts(b.country, b.state);
    f.scountry.innerHTML = countryOpts(''); f.sstate.innerHTML = stateOpts('', '');
    f.bcountry.addEventListener('change', () => f.bstate.innerHTML = stateOpts(f.bcountry.value, ''));
    f.scountry.addEventListener('change', () => f.sstate.innerHTML = stateOpts(f.scountry.value, ''));
    if (u) { f.bfirst.value = b.first || u.firstName; f.blast.value = b.last || u.lastName; f.bcompany.value = b.company || ''; f.bstreet.value = b.street || ''; f.bzip.value = b.zip || ''; f.bemail.value = b.email || u.email; f.bphone.value = b.phone || u.phone || ''; }
    $('#shipToggle').addEventListener('change', e => $('#shipBox').classList.toggle('open', e.target.checked));
    /* summary */
    const sum = () => {
      $('#sumItems').innerHTML = Cart.items().map(i => `<div class="sum-item"><img src="${imgSrc(i.p)}" alt=""><span>${esc(i.p.name)} <small>x${i.qty}</small></span><b>${money(i.p.price * i.qty)}</b></div>`).join('');
      $('#sumSub').textContent = money(Cart.subtotal()); $('#sumTotal').textContent = money(Cart.total());
      $('#sumDisc').parentElement.style.display = Cart.discount() ? 'flex' : 'none'; $('#sumDisc').textContent = '−' + money(Cart.discount());
    };
    sum(); document.addEventListener('eb:cart', sum);
    /* payment methods */
    $$('input[name=pay]').forEach(r => r.addEventListener('change', () => { $('#cardBox').classList.toggle('open', r.value === 'Credit Card' && r.checked); $$('.pay-opt').forEach(o => o.classList.toggle('on', o.querySelector('input').checked)); }));
    f.cnum.addEventListener('input', () => f.cnum.value = f.cnum.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim());
    f.cexp.addEventListener('input', () => { let v = f.cexp.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); f.cexp.value = v; });
    f.ccvc.addEventListener('input', () => f.ccvc.value = f.ccvc.value.replace(/\D/g, '').slice(0, 4));

    f.addEventListener('submit', e => {
      e.preventDefault(); V.clear(f);
      const need = ['bfirst', 'blast', 'bstreet', 'bcountry', 'bstate', 'bzip', 'bemail', 'bphone', 'slot']; if ($('#shipToggle').checked) need.push('sfirst', 'slast', 'sstreet', 'scountry', 'sstate', 'szip');
      let bad = V.req(f, need);
      if (!bad && !V.email(f.bemail.value)) { V.err(f.bemail, 'Enter a valid email address'); bad = f.bemail; }
      if (!bad && !V.phone(f.bphone.value)) { V.err(f.bphone, 'Enter a valid phone number'); bad = f.bphone; }
      if (!bad && !V.zip(f.bzip.value)) { V.err(f.bzip, 'Enter a valid zip code'); bad = f.bzip; }
      const pay = f.pay.value;
      if (!bad && pay === 'Credit Card') {
        const n = f.cnum.value.replace(/\s/g, '');
        if (!f.cname.value.trim()) { V.err(f.cname, 'Name on card is required'); bad = f.cname; }
        else if (!luhn(n)) { V.err(f.cnum, 'Enter a valid card number (try 4242 4242 4242 4242)'); bad = f.cnum; }
        else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.cexp.value)) { V.err(f.cexp, 'Use MM/YY'); bad = f.cexp; }
        else if (!/^\d{3,4}$/.test(f.ccvc.value)) { V.err(f.ccvc, 'Invalid CVC'); bad = f.ccvc; }
      }
      if (bad) { bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); bad.focus(); toast('Please fix the highlighted fields', 'error'); return; }
      const info = {
        email: f.bemail.value.trim().toLowerCase(), payment: pay, notes: ['Delivery: ' + f.slot.value, f.notes.value.trim()].filter(Boolean).join('. '),
        billing: { first: f.bfirst.value, last: f.blast.value, company: f.bcompany.value, street: f.bstreet.value, country: f.bcountry.value, state: f.bstate.value, zip: f.bzip.value, email: f.bemail.value, phone: f.bphone.value },
        shipping_addr: null
      };
      info.shipping_addr = $('#shipToggle').checked ? { first: f.sfirst.value, last: f.slast.value, company: '', street: f.sstreet.value, country: f.scountry.value, state: f.sstate.value, zip: f.szip.value, email: info.billing.email, phone: info.billing.phone } : info.billing;
      const finish = () => { const o = Orders.place(info); Cart.clear(); location.href = 'order-success.html?id=' + o.id; };
      if (pay === 'Paypal' || pay === 'Amazon Pay' || pay === 'Credit Card') payModal(pay, finish); else { $('#placeOrder').classList.add('loading'); setTimeout(finish, 700); }
    });
  };
  function payModal(provider, done) {
    let m = $('#payModal');
    if (!m) { document.body.insertAdjacentHTML('beforeend', `<div class="pay-modal" id="payModal"><div class="pay-box"><div class="pay-spin"><i class="bi bi-lock-fill"></i></div><h3 id="payTitle"></h3><p id="payMsg"></p><div class="pay-bar"><span></span></div></div></div>`); m = $('#payModal'); }
    const via = provider === 'Credit Card' ? 'your card' : provider;
    $('#payTitle').textContent = provider === 'Credit Card' ? 'Processing payment' : `Redirecting to ${provider}`;
    m.classList.remove('ok'); m.classList.add('open'); document.body.classList.add('no-scroll');
    const msgs = [`Connecting securely to ${via}…`, 'Verifying payment details…', 'Authorising payment…'];
    msgs.forEach((t, i) => setTimeout(() => $('#payMsg').textContent = t, i * 850));
    setTimeout(() => { m.classList.add('ok'); $('#payTitle').textContent = 'Payment successful'; $('#payMsg').textContent = 'Placing your order…'; }, 2600);
    setTimeout(done, 3400);
  }

  /* =========================================================
     ORDER SUCCESS (+ confetti)
  ========================================================= */
  P['order-success'] = () => {
    const o = Orders.get(qs.get('id') || store.get('lastOrder', ''));
    if (!o) { $('#successApp').innerHTML = `<div class="empty-state wide"><i class="bi bi-receipt"></i><h3>No recent order found</h3><a class="green-button" href="shop.html">Continue shopping</a></div>`; return; }
    $('#orderId').textContent = '#' + o.id; $('#orderDate').textContent = dmy(o.date); $('#orderTotal').textContent = money(Orders.total(o)); $('#orderPay').textContent = o.payment;
    $('#orderMail').textContent = o.email;
    $('#orderItems').innerHTML = o.items.map(i => { const p = byId(i.id); return `<div class="sum-item"><img src="${imgSrc(p)}" alt=""><span>${esc(p.name)} <small>x${i.qty}</small></span><b>${money(i.price * i.qty)}</b></div>`; }).join('');
    $('#viewOrder').href = 'order-details.html?id=' + o.id; $('#trackOrder').href = 'track-order.html?id=' + o.id;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const box = document.createElement('div'); box.className = 'confetti'; const cols = ['#00b207', '#ff8a00', '#84d187', '#ea4b48', '#ffd23f', '#2c742f'];
      for (let i = 0; i < 70; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * 1.2}s;animation-duration:${2.4 + Math.random() * 2}s;transform:rotate(${Math.random() * 360}deg);width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 8}px`; box.appendChild(s); }
      document.body.appendChild(box); setTimeout(() => box.remove(), 6000);
    }
  };

  /* =========================================================
     BLOG
  ========================================================= */
  function blogSidebar(onFilter) {
    const side = $('#blogSide'); if (!side) return;
    side.innerHTML = `
      <form class="side-search" id="blogSearch"><i class="bi bi-search"></i><input type="search" placeholder="Search..." aria-label="Search blog"></form>
      <div class="side-block"><h4>Top Categories</h4><ul class="cat-list">${EB.blogCategories.map(([c, n]) => `<li><a href="blog.html?cat=${encodeURIComponent(c)}">${c}<em>(${n})</em></a></li>`).join('')}</ul></div>
      <div class="side-block"><h4>Popular Tag</h4><div class="tag-cloud">${['Healthy', 'Low fat', 'Vegetarian', 'Bread', 'Kid foods', 'Vitamins', 'Snacks', 'Tiffin', 'Meat', 'Launch', 'Dinner'].map(t => `<a href="blog.html?tag=${encodeURIComponent(t)}" class="${qs.get('tag') === t ? 'on' : ''}">${t}</a>`).join('')}</div></div>
      <div class="side-block"><h4>Our Gallery</h4><div class="mini-gallery">${EB.galleryPhotos.map((src, i) => `<a href="#"><img src="${src}" alt="Gallery ${i + 1}" loading="lazy"></a>`).join('')}</div></div>
      <div class="side-block"><h4>Recently Added</h4>${EB.blog.slice(0, 3).map(b => `<a class="recent" href="blog-single.html?id=${b.id}"><img src="./Images/blog/${b.img}" alt="" loading="lazy"><div><b>${esc(b.title.slice(0, 48))}…</b><span><i class="bi bi-calendar3"></i> Apr 25, 2026</span></div></a>`).join('')}</div>`;
    $('#blogSearch').addEventListener('submit', e => { e.preventDefault(); location.href = 'blog.html?q=' + encodeURIComponent($('input', e.target).value.trim()); });
    $('input', $('#blogSearch')).value = qs.get('q') || '';
  }
  P.blog = () => {
    blogSidebar();
    const cat = qs.get('cat'), tag = qs.get('tag'), q = (qs.get('q') || '').toLowerCase(); let page = 1; const per = 6;
    const list = EB.blog.filter(b => (!cat || b.cat === cat) && (!tag || b.tags.includes(tag)) && (!q || b.title.toLowerCase().includes(q)));
    const draw = () => {
      $('#blogCount').innerHTML = `<b>${list.length}</b> Results Found`;
      $('#blogGrid').innerHTML = list.length ? list.slice((page - 1) * per, page * per).map((b, i) => `
        <a href="blog-single.html?id=${b.id}" class="blog-card reveal" data-delay="${i * 70}"><div class="bc-img"><img src="./Images/blog/${b.img}" alt="${esc(b.title)}" loading="lazy">${b.video ? '<span class="bc-play"><i class="bi bi-play-fill"></i></span>' : ''}<div class="news-date"><strong>18</strong><span>NOV</span></div></div>
        <div class="bc-body"><div class="nc-meta"><span><i class="bi bi-tag"></i> ${esc(b.cat)}</span><span><i class="bi bi-person"></i> By ${b.author}</span><span><i class="bi bi-chat-square"></i> ${b.comments} Comments</span></div><h3>${esc(b.title)}</h3><span class="read-more">Read More <i class="bi bi-arrow-right"></i></span></div></a>`).join('') : `<div class="no-results"><i class="bi bi-journal-x"></i><h4>No articles found</h4><a class="green-button" href="blog.html">View all articles</a></div>`;
      EB.initReveal($('#blogGrid'));
      pagination(Math.ceil(list.length / per), page, n => { page = n; draw(); $('#blogTop').scrollIntoView({ behavior: 'smooth' }); }, $('#blogPager'));
    }; draw();
    $('#blogSort')?.addEventListener('change', e => { if (e.target.value === 'old') list.sort((a, b) => a.id - b.id); else list.sort((a, b) => b.id - a.id); page = 1; draw(); });
    $$('[data-filter-toggle]').forEach(b => b.addEventListener('click', () => { $('#blogSide').classList.toggle('open'); }));
  };
  P['blog-single'] = () => {
    blogSidebar();
    const b = EB.blog.find(x => x.id === +qs.get('id')) || EB.blog[0]; document.title = `${b.title} | EcoBazar`;
    $('#bsImg').src = `./Images/blog/${b.img}`; $('#bsImg').alt = b.title; $('#bsCat').textContent = b.cat; $('#bsComments').textContent = b.comments + ' Comments';
    $('#bsTitle').textContent = b.title; $('#bcBlog').textContent = 'Single Blog';
    $('#bsImgA').src = `./Images/blog/${EB.blog[(b.id) % 12].img}`; $('#bsImgB').src = `./Images/blog/${EB.blog[(b.id + 4) % 12].img}`;
    const url = location.href;
    $('#bsShare').innerHTML = `<a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener" aria-label="Facebook"><i class="bi bi-facebook"></i></a><a class="on" href="https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}" target="_blank" rel="noopener" aria-label="Twitter"><i class="bi bi-twitter"></i></a><a href="https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener" aria-label="Pinterest"><i class="bi bi-pinterest"></i></a><a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a><a href="#" id="copyLink" aria-label="Copy link"><i class="bi bi-link-45deg"></i></a>`;
    $('#copyLink').addEventListener('click', e => { e.preventDefault(); navigator.clipboard?.writeText(url).then(() => toast('Link copied')); });
    const key = 'comments_' + b.id; const draw = () => {
      const l = store.get(key, []); $('#commentList').innerHTML = l.length ? `<h4 class="cm-title">${l.length} Comment${l.length > 1 ? 's' : ''}</h4>` + l.map(c => `<div class="comment"><span class="cm-av">${esc(c.name.charAt(0).toUpperCase())}</span><div><b>${esc(c.name)}</b> <small>${esc(c.when)}</small><p>${esc(c.text)}</p></div></div>`).join('') : '';
    }; draw();
    const f = F($('#commentForm')); const u = Auth.user(); if (u) { f.name.value = Auth.name(u); f.email.value = u.email; }
    f.addEventListener('submit', e => {
      e.preventDefault(); V.clear(f); let bad = V.req(f, ['name', 'email', 'text']);
      if (!bad && !V.email(f.email.value)) { V.err(f.email, 'Enter a valid email'); bad = f.email; }
      if (bad) { bad.focus(); return; }
      const l = store.get(key, []); l.unshift({ name: f.name.value.trim(), text: f.text.value.trim(), when: 'Just now' }); store.set(key, l); f.text.value = ''; draw(); toast('Comment posted!');
    });
    const i = EB.blog.findIndex(x => x.id === b.id); const prev = EB.blog[(i + 11) % 12], next = EB.blog[(i + 1) % 12];
    $('#postNav').innerHTML = `<a href="blog-single.html?id=${prev.id}"><i class="bi bi-arrow-left"></i><span><small>Previous</small>${esc(prev.title.slice(0, 40))}…</span></a><a href="blog-single.html?id=${next.id}" class="r"><span><small>Next</small>${esc(next.title.slice(0, 40))}…</span><i class="bi bi-arrow-right"></i></a>`;
  };

  /* =========================================================
     CONTACT / FAQ
  ========================================================= */
  P.contact = () => {
    const f = F($('#contactForm'));
    f.addEventListener('submit', e => {
      e.preventDefault(); V.clear(f); let bad = V.req(f, ['name', 'email', 'subject', 'message']);
      if (!bad && !V.email(f.email.value)) { V.err(f.email, 'Enter a valid email address'); bad = f.email; }
      if (!bad && f.message.value.trim().length < 10) { V.err(f.message, 'Message is too short (min 10 characters)'); bad = f.message; }
      if (bad) { bad.focus(); return; }
      const btn = $('button', f); btn.classList.add('loading');
      setTimeout(() => { const l = store.get('messages', []); l.push({ name: f.name.value, email: f.email.value, subject: f.subject.value, message: f.message.value, at: Date.now() }); store.set('messages', l); btn.classList.remove('loading'); f.reset(); $('#contactOk').classList.add('show'); toast('Message sent successfully!'); setTimeout(() => $('#contactOk').classList.remove('show'), 6000); }, 900);
    });
  };
  P.faq = () => {
    const host = $('#faqList');
    host.innerHTML = EB.faq.map(([q, a], i) => `<div class="acc ${i === 0 ? 'open' : ''}"><button class="acc-head" aria-expanded="${i === 0}"><span>${esc(q)}</span><i class="bi bi-plus"></i></button><div class="acc-body"><div><p>${esc(a)}</p></div></div></div>`).join('');
    host.addEventListener('click', e => {
      const h = e.target.closest('.acc-head'); if (!h) return; const it = h.parentElement, was = it.classList.contains('open');
      $$('.acc', host).forEach(x => { x.classList.remove('open'); $('.acc-head', x).setAttribute('aria-expanded', 'false'); });
      if (!was) { it.classList.add('open'); h.setAttribute('aria-expanded', 'true'); }
    });
  };

  /* =========================================================
     AUTH
  ========================================================= */
  const next = () => { const n = qs.get('next'); return n && !/^(https?:)?\/\//.test(n) ? n : 'dashboard.html'; };
  P.login = () => {
    if (Auth.user()) { location.replace(next()); return; }
    const f = F($('#loginForm'));
    $('#demoFill').addEventListener('click', () => { f.email.value = Auth.demo.email; f.password.value = Auth.demo.password; toast('Demo credentials filled in'); });
    f.addEventListener('submit', e => {
      e.preventDefault(); V.clear(f); let bad = V.req(f, ['email', 'password']);
      if (!bad && !V.email(f.email.value)) { V.err(f.email, 'Enter a valid email address'); bad = f.email; }
      if (bad) { bad.focus(); return; }
      const r = Auth.login(f.email.value, f.password.value, f.remember.checked);
      if (!r.ok) { V.err(r.msg.includes('password') ? f.password : f.email, r.msg); $('.auth-box').classList.add('shake'); setTimeout(() => $('.auth-box').classList.remove('shake'), 500); return; }
      toast(`Welcome back, ${r.user.firstName}!`); setTimeout(() => location.href = next(), 700);
    });
  };
  P.signup = () => {
    if (Auth.user()) { location.replace('dashboard.html'); return; }
    const f = F($('#signupForm')), bar = $('#pwStrength');
    f.password.addEventListener('input', () => {
      const v = f.password.value; let s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
      bar.dataset.s = v ? s : 0; $('#pwLabel').textContent = v ? ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][s] : '';
    });
    f.addEventListener('submit', e => {
      e.preventDefault(); V.clear(f); let bad = V.req(f, ['email', 'password', 'confirm']);
      if (!bad && !V.email(f.email.value)) { V.err(f.email, 'Enter a valid email address'); bad = f.email; }
      if (!bad && f.password.value.length < 8) { V.err(f.password, 'Password must be at least 8 characters'); bad = f.password; }
      if (!bad && f.password.value !== f.confirm.value) { V.err(f.confirm, 'Passwords do not match'); bad = f.confirm; }
      if (!bad && !f.terms.checked) { V.err(f.terms, 'Please accept the terms & conditions'); bad = f.terms; }
      if (bad) { bad.focus(); return; }
      const r = Auth.signup(f.email.value, f.password.value);
      if (!r.ok) { V.err(f.email, r.msg); f.email.focus(); return; }
      toast('Account created successfully!'); setTimeout(() => location.href = 'dashboard.html', 800);
    });
  };
  P.forgot = () => {
    const f = F($('#forgotForm'));
    f.addEventListener('submit', e => {
      e.preventDefault(); V.clear(f);
      if (!V.email(f.email.value)) { V.err(f.email, 'Enter a valid email address'); return; }
      $('button', f).classList.add('loading'); setTimeout(() => { $('#forgotStep1').hidden = true; $('#forgotStep2').hidden = false; $('#forgotMail').textContent = f.email.value; }, 900);
    });
  };

  /* =========================================================
     ACCOUNT AREA
  ========================================================= */
  function accountShell(active) {
    if (!Auth.guard()) return null;
    const items = [['dashboard', 'Dashboard', 'dashboard.html', 'bi-grid-1x2-fill'], ['order-history', 'Order History', 'order-history.html', 'bi-arrow-repeat'], ['wishlist', 'Wishlist', 'wishlist.html', 'bi-heart'], ['cart', 'Shopping Cart', 'cart.html', 'bi-bag'], ['settings', 'Settings', 'settings.html', 'bi-gear'], ['logout', 'Log-out', '#', 'bi-box-arrow-right']];
    $('#accNav').innerHTML = `<h4>Navigation</h4>` + items.map(([k, l, h, ic]) => `<a href="${h}" class="${k === active ? 'active' : ''}" ${k === 'logout' ? 'data-logout' : ''}><i class="bi ${ic}"></i>${l}</a>`).join('');
    return Auth.user();
  }
  const orderRows = list => list.map(o => `<tr><td data-l="Order ID">#${o.id}</td><td data-l="Date">${dmy(o.date)}</td><td data-l="Total"><b>${money(Orders.total(o))}</b> <span class="muted">(${Orders.countItems(o)} Product${Orders.countItems(o) > 1 ? 's' : ''})</span></td><td data-l="Status"><span class="${statusCls(Orders.status(o))}">${Orders.status(o)}</span></td><td class="al-r"><a class="link-g" href="order-details.html?id=${o.id}">View Details</a> <button type="button" class="link-g buy-again" data-order="${o.id}" style="border:0;background:none">Buy again</button></td></tr>`).join('');
  const orderTable = list => `<div class="tbl-wrap"><table class="eco-table orders"><thead><tr><th>Order ID</th><th>Date</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>${orderRows(list)}</tbody></table></div>`;
  const addrLines = a => a ? `${esc(a.street || '')}${a.state ? ', ' + esc(a.state) : ''}${a.zip ? ' ' + esc(a.zip) : ''}` : '';

  P.dashboard = () => {
    const u = accountShell('dashboard'); if (!u) return; const b = u.billing || {};
    $('#dbAvatar').src = avatarOf(u); $('#dbName').textContent = Auth.name(u);
    $('#dbBill').innerHTML = `<h5>${esc(Auth.name(u))}</h5><p>${addrLines(b) || '<span class="muted">No billing address yet</span>'}</p><a href="mailto:${esc(b.email || u.email)}" class="mail">${esc(b.email || u.email)}</a><p class="phone">${esc(b.phone || u.phone || '')}</p>`;
    const l = Orders.forUser(u);
    $('#dbOrders').innerHTML = l.length ? orderTable(l.slice(0, 6)) : `<div class="empty-state"><i class="bi bi-receipt"></i><h3>No orders yet</h3><a class="green-button" href="shop.html">Start shopping</a></div>`;
  };
  document.addEventListener('click', e => { const b = e.target.closest('.buy-again'); if (!b) return; const o = Orders.get(b.dataset.order); if (!o) return; o.items.forEach(i => Cart.add(i.id, i.qty)); EB.openDrawer('cart'); });

  P['order-history'] = () => {
    const u = accountShell('order-history'); if (!u) return; const l = Orders.forUser(u), per = 11; let page = 1;
    const draw = () => {
      $('#ohTable').innerHTML = l.length ? orderTable(l.slice((page - 1) * per, page * per)) : `<div class="empty-state"><i class="bi bi-receipt"></i><h3>No orders yet</h3><p>When you place an order it will show up here.</p><a class="green-button" href="shop.html">Start shopping</a></div>`;
      pagination(Math.ceil(l.length / per), page, n => { page = n; draw(); }, $('#ohPager'));
    }; draw();
  };
  P['order-details'] = () => {
    const u = accountShell('order-history'); if (!u) return;
    const o = Orders.get(qs.get('id')); if (!o || o.email !== u.email) { $('#odApp').innerHTML = `<div class="empty-state wide"><i class="bi bi-receipt"></i><h3>Order not found</h3><a class="green-button" href="order-history.html">Back to list</a></div>`; return; }
    const b = o.billing || u.billing || {}, s = o.shipping_addr || b, step = Orders.step(o), n = Orders.countItems(o);
    const addr = a => `<h5>${esc(((a.first || u.firstName) + ' ' + (a.last || u.lastName)).trim())}</h5><p>${addrLines(a) || '4140 Parker Rd. Allentown, New Mexico 31134'}</p><small>EMAIL</small><b>${esc(a.email || u.email)}</b><small>PHONE</small><b>${esc(a.phone || u.phone || '')}</b>`;
    const sub = Orders.subtotal(o);
    $('#odApp').innerHTML = `
      <div class="od-head"><h3>Order Details <span>• ${dmy(o.date)} • ${n} Product${n > 1 ? 's' : ''}</span></h3><a class="link-g" href="order-history.html">Back to List</a></div>
      <div class="od-top"><div class="od-addr"><div><h6>BILLING ADDRESS</h6>${addr(b)}</div><div><h6>SHIPPING ADDRESS</h6>${addr(s)}</div></div>
        <div class="od-sum"><div class="od-id"><div><h6>ORDER ID:</h6><b>#${o.id}</b></div><div><h6>PAYMENT METHOD:</h6><b>${esc(o.payment)}</b></div></div>
          <div class="row-l"><span>Subtotal:</span><b>${money(sub)}</b></div><div class="row-l"><span>Discount</span><b>${o.discount ? '−' + money(o.discount) : (sub > 300 ? '20%' : '0%')}</b></div><div class="row-l"><span>Shipping</span><b>Free</b></div>
          <div class="row-l total"><span>Total</span><b class="g">${money(Orders.total(o))}</b></div></div></div>
      <div class="timeline" style="--step:${step}">${EB.STEPS.map((t, i) => `<div class="tl-step ${i + 1 < step ? 'done' : ''} ${i + 1 === step ? 'now' : ''}"><span class="tl-dot">${i + 1 < step ? '<i class="bi bi-check-lg"></i>' : String(i + 1).padStart(2, '0')}</span><em>${t}</em></div>`).join('')}<div class="tl-line"><span style="width:${(Math.min(step, 4) - 1) / 3 * 100}%"></span></div></div>
      <div class="tbl-wrap"><table class="eco-table od-items"><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th></tr></thead><tbody>${o.items.map(i => { const p = byId(i.id); return `<tr><td data-l="Product"><a class="cell-prod" href="${productUrl(p)}"><img src="${imgSrc(p)}" alt=""><span>${esc(p.name)}</span></a></td><td data-l="Price">${money(i.price)}</td><td data-l="Quantity">x${i.qty}</td><td data-l="Subtotal"><b>${money(i.price * i.qty)}</b></td></tr>`; }).join('')}</tbody></table></div>
      <div class="od-actions"><button class="pill-btn ghost" id="reorder"><i class="bi bi-arrow-repeat"></i> Reorder</button><button class="pill-btn ghost" onclick="window.print()"><i class="bi bi-printer"></i> Print invoice</button><a class="pill-btn ghost" href="track-order.html?id=${o.id}"><i class="bi bi-geo-alt"></i> Track order</a></div>`;
    $('#reorder').addEventListener('click', () => { o.items.forEach(i => Cart.add(i.id, i.qty)); EB.openDrawer('cart'); });
    if (!o.fixed) setInterval(() => { if (Orders.step(o) !== step) location.reload(); }, 15000);
  };

  P.settings = () => {
    const u = accountShell('settings'); if (!u) return; const b = u.billing || {};
    const fa = F($('#accountForm')), fb = F($('#billingForm')), fp = F($('#passwordForm'));
    fa.first.value = u.firstName; fa.last.value = u.lastName; fa.email.value = u.email; fa.phone.value = u.phone || '';
    $('#avatarImg').src = avatarOf(u);
    fb.bcountry.innerHTML = countryOpts(b.country || 'United States'); fb.bstate.innerHTML = stateOpts(b.country || 'United States', b.state);
    fb.bcountry.addEventListener('change', () => fb.bstate.innerHTML = stateOpts(fb.bcountry.value, ''));
    Object.entries({ bfirst: b.first || u.firstName, blast: b.last || u.lastName, bcompany: b.company || u.company || '', bstreet: b.street || '', bzip: b.zip || '', bemail: b.email || u.email, bphone: b.phone || u.phone || '' }).forEach(([k, v]) => fb[k].value = v);
    /* avatar (resized to keep storage small) */
    $('#chooseImg').addEventListener('click', () => $('#avatarFile').click());
    $('#avatarFile').addEventListener('change', e => {
      const file = e.target.files[0]; if (!file) return;
      if (!/^image\//.test(file.type)) { toast('Please choose an image file', 'error'); return; }
      if (file.size > 5 * 1024 * 1024) { toast('Image must be under 5 MB', 'error'); return; }
      const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), s = Math.min(1, 256 / Math.max(im.width, im.height)); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const data = c.toDataURL('image/jpeg', .85); Auth.update({ avatar: data }); $('#avatarImg').src = data; toast('Profile photo updated'); }; im.src = r.result; }; r.readAsDataURL(file);
    });
    fa.addEventListener('submit', e => {
      e.preventDefault(); V.clear(fa); let bad = V.req(fa, ['first', 'last', 'email']);
      if (!bad && !V.email(fa.email.value)) { V.err(fa.email, 'Enter a valid email address'); bad = fa.email; }
      if (!bad && fa.phone.value && !V.phone(fa.phone.value)) { V.err(fa.phone, 'Enter a valid phone number'); bad = fa.phone; }
      if (!bad && fa.email.value.toLowerCase() !== u.email.toLowerCase() && JSON.parse(localStorage.getItem('eb_users') || '[]').some(x => x.email.toLowerCase() === fa.email.value.toLowerCase())) { V.err(fa.email, 'This email is already used'); bad = fa.email; }
      if (bad) { bad.focus(); return; }
      const oldEmail = u.email; const nu = Auth.update({ firstName: fa.first.value.trim(), lastName: fa.last.value.trim(), email: fa.email.value.trim().toLowerCase(), phone: fa.phone.value.trim() });
      if (nu.email !== oldEmail) { const os = Orders.all(); os.forEach(o => { if (o.email === oldEmail) o.email = nu.email; }); store.set('orders', os); }
      EB.renderAccountLinks(); toast('Account settings saved');
    });
    fb.addEventListener('submit', e => {
      e.preventDefault(); V.clear(fb); let bad = V.req(fb, ['bfirst', 'blast', 'bstreet', 'bcountry', 'bstate', 'bzip', 'bemail', 'bphone']);
      if (!bad && !V.email(fb.bemail.value)) { V.err(fb.bemail, 'Enter a valid email address'); bad = fb.bemail; }
      if (!bad && !V.phone(fb.bphone.value)) { V.err(fb.bphone, 'Enter a valid phone number'); bad = fb.bphone; }
      if (!bad && !V.zip(fb.bzip.value)) { V.err(fb.bzip, 'Enter a valid zip code'); bad = fb.bzip; }
      if (bad) { bad.focus(); return; }
      Auth.update({ billing: { first: fb.bfirst.value, last: fb.blast.value, company: fb.bcompany.value, street: fb.bstreet.value, country: fb.bcountry.value, state: fb.bstate.value, zip: fb.bzip.value, email: fb.bemail.value, phone: fb.bphone.value } }); toast('Billing address saved');
    });
    fp.addEventListener('submit', e => {
      e.preventDefault(); V.clear(fp); let bad = V.req(fp, ['current', 'newpw', 'confirm']);
      if (!bad && fp.current.value !== Auth.user().password) { V.err(fp.current, 'Current password is incorrect'); bad = fp.current; }
      if (!bad && fp.newpw.value.length < 8) { V.err(fp.newpw, 'Use at least 8 characters'); bad = fp.newpw; }
      if (!bad && fp.newpw.value === fp.current.value) { V.err(fp.newpw, 'New password must be different'); bad = fp.newpw; }
      if (!bad && fp.newpw.value !== fp.confirm.value) { V.err(fp.confirm, 'Passwords do not match'); bad = fp.confirm; }
      if (bad) { bad.focus(); return; }
      Auth.update({ password: fp.newpw.value }); fp.reset(); toast('Password changed successfully');
    });
    if (location.hash) setTimeout(() => $(location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
  };

  P['track-order'] = () => {
    const f = F($('#trackForm')), host = $('#trackResult');
    const show = o => {
      const step = Orders.step(o);
      host.innerHTML = `<div class="box track-card reveal in"><div class="od-head"><h3>Order #${o.id} <span>• ${dmy(o.date)}</span></h3><span class="${statusCls(Orders.status(o))} big">${Orders.status(o)}</span></div>
        <div class="timeline" style="--step:${step}">${EB.STEPS.map((t, i) => `<div class="tl-step ${i + 1 < step ? 'done' : ''} ${i + 1 === step ? 'now' : ''}"><span class="tl-dot">${i + 1 < step ? '<i class="bi bi-check-lg"></i>' : String(i + 1).padStart(2, '0')}</span><em>${t}</em></div>`).join('')}<div class="tl-line"><span style="width:${(Math.min(step, 4) - 1) / 3 * 100}%"></span></div></div>
        <p class="track-sum">${Orders.countItems(o)} item(s) • Total <b>${money(Orders.total(o))}</b> • Paid with ${esc(o.payment)}</p></div>`;
      host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    f.addEventListener('submit', e => {
      e.preventDefault(); V.clear(f); let bad = V.req(f, ['id', 'email']);
      if (!bad && !V.email(f.email.value)) { V.err(f.email, 'Enter a valid email address'); bad = f.email; }
      if (bad) { bad.focus(); return; }
      const o = Orders.get(f.id.value.trim()); if (!o || o.email.toLowerCase() !== f.email.value.trim().toLowerCase()) { host.innerHTML = `<div class="box track-card"><p class="err-big"><i class="bi bi-exclamation-circle"></i> We couldn't find an order with that ID and email. Please check and try again.</p></div>`; return; }
      show(o);
    });
    if (qs.get('id')) { const u = Auth.user(); f.id.value = qs.get('id'); if (u) { f.email.value = u.email; f.requestSubmit(); } }
  };

  /* ---------- about page counters / misc ---------- */
  P.about = () => {
    const host = $('#aboutTesti'); if (!host) return; let start = 0; const n = EB.testimonials.length;
    const draw = () => { host.style.opacity = 0; setTimeout(() => { host.dataset.start = start; EB.comps.testimonials(host); host.style.opacity = 1; }, 200); };
    host.style.transition = 'opacity .25s';
    $('#tNext').addEventListener('click', () => { start = (start + 1) % (n - 2); draw(); });
    $('#tPrev').addEventListener('click', () => { start = (start + n - 3) % (n - 2); draw(); });
  };
  P['404'] = () => { };

  (P[PAGE] || (() => { }))();
})();
