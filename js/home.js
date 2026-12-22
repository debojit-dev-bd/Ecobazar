/* =========================================================
   EcoBazar home-page sections (used by index + home-2 … home-5)
   Sections are switched on with   data-comp="name"   in the HTML.
========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, money, products, byId, imgSrc, productUrl, stars, card, mini, featured, catLabel, initReveal } = EB;
  const ids = el => (el.dataset.ids || '').split(',').map(Number).filter(Boolean);
  const comps = {};

  /* ---------- hero slider (fade + staggered text, swipe, pause on hover) ---------- */
  comps.hero = root => {
    const slides = $$('.hero-slide', root), dots = $$('.slider-dots button', root);
    if (!slides.length) return;
    let cur = 0, timer;
    const show = i => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === cur));
      dots.forEach((d, k) => d.classList.toggle('active', k === cur));
    };
    const restart = () => { clearInterval(timer); timer = setInterval(() => { if (!root.matches(':hover')) show(cur + 1); }, 5500); };
    $('.slider-arrow.prev', root)?.addEventListener('click', () => { show(cur - 1); restart(); });
    $('.slider-arrow.next', root)?.addEventListener('click', () => { show(cur + 1); restart(); });
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); restart(); }));
    let sx = 0;
    root.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) { show(cur + (dx < 0 ? 1 : -1)); restart(); } });
    show(0); restart();
  };

  /* ---------- catalog: category tabs + sort + load more ---------- */
  comps.catalog = root => {
    const grid = $('.products-grid', root), btns = $$('.category-btn', root), title = $('.cat-title', root), count = $('.cat-count', root),
      sort = $('.product-sort', root), more = $('.load-more-btn', root), filterBar = $('.category-filter', root);
    const per = +root.dataset.per || 10, cols = root.dataset.cats;
    let cat = 'All', visible = per, list = [];
    if (filterBar && !btns.length) {
      const cats = (cols ? cols.split(',') : ['All', ...EB.categories.map(c => c.key)]);
      filterBar.innerHTML = cats.map(k => {
        const c = EB.categories.find(x => x.key === k); const n = k === 'All' ? products.length : products.filter(p => p.category === k).length;
        return `<button class="category-btn ${k === 'All' ? 'active' : ''}" data-category="${k}">${c ? `<i class="bi ${c.icon}"></i> ${c.label}` : `All <span>${n}</span>`}</button>`;
      }).join('');
    }
    const render = () => {
      const vis = list.slice(0, visible);
      grid.innerHTML = vis.map((p, i) => card(p, (i % per) * 45)).join('') || '<p class="empty-note">No products found in this category.</p>';
      if (count) count.textContent = `Showing ${vis.length} of ${list.length} products`;
      if (more) more.style.display = vis.length < list.length ? 'block' : 'none';
    };
    const apply = () => {
      list = cat === 'All' ? [...products] : products.filter(p => p.category === cat);
      const s = sort?.value;
      if (s === 'low') list.sort((a, b) => a.price - b.price); else if (s === 'high') list.sort((a, b) => b.price - a.price);
      else if (s === 'name') list.sort((a, b) => a.name.localeCompare(b.name)); else list.sort((a, b) => a.id - b.id);
      if (title) title.textContent = cat === 'All' ? 'All Products' : catLabel(cat);
      $$('.category-btn', root).forEach(b => b.classList.toggle('active', b.dataset.category === cat));
      render();
    };
    root.addEventListener('click', e => { const b = e.target.closest('.category-btn'); if (b) { cat = b.dataset.category; visible = per; apply(); } });
    sort?.addEventListener('change', () => { visible = per; apply(); });
    more?.addEventListener('click', () => { visible += per; render(); });
    document.addEventListener('eb:wishlist', render);
    window.filterProducts = k => { cat = k; visible = per; apply(); };
    apply();
  };

  /* ---------- featured / mini lists ---------- */
  comps.featured = el => {
    const list = ids(el).map(byId).filter(Boolean);
    el.innerHTML = list.map(featured).join('');
    $$('.featured-card', el).forEach((c, i) => { c.style.transitionDelay = i * 90 + 'ms'; });
    const io = new IntersectionObserver((en, o) => en.forEach(x => { if (x.isIntersecting) { $$('.featured-card', el).forEach(c => c.classList.add('show-card')); o.disconnect(); } }), { threshold: .12 });
    io.observe(el);
    document.addEventListener('eb:wishlist', () => { el.innerHTML = list.map(featured).join(''); $$('.featured-card', el).forEach(c => c.classList.add('show-card')); });
  };
  comps.minis = el => { el.innerHTML = ids(el).map(byId).filter(Boolean).map(mini).join(''); };
  comps.cards = el => {
    const list = ids(el).map(byId).filter(Boolean);
    const draw = () => el.innerHTML = list.map((p, i) => card(p, i * 60)).join(''); draw(); document.addEventListener('eb:wishlist', draw);
  };

  /* ---------- deal-of-the-month countdown (always counts to end of the current month) ---------- */
  comps.timer = root => {
    const n = new Date(); const end = new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime() - 1000;
    const set = (k, v) => { const e = $(`[data-t="${k}"]`, root); if (!e) return; const s = String(v).padStart(2, '0'); if (e.textContent !== s) { e.textContent = s; e.classList.remove('tick'); void e.offsetWidth; e.classList.add('tick'); } };
    const tick = () => {
      let d = Math.max(0, end - Date.now());
      set('d', Math.floor(d / 864e5)); set('h', Math.floor(d % 864e5 / 36e5)); set('m', Math.floor(d % 36e5 / 6e4)); set('s', Math.floor(d % 6e4 / 1e3));
    };
    tick(); setInterval(tick, 1000);
  };

  /* ---------- latest news (from blog data) ---------- */
  comps.news = el => {
    const n = +el.dataset.limit || 3, start = +el.dataset.start || 0;
    el.innerHTML = EB.blog.slice(start, start + n).map(b => `
      <a href="blog-single.html?id=${b.id}" class="news-card2 reveal"><div class="nc-img"><img src="./Images/blog/${b.img}" alt="${esc(b.title)}" loading="lazy"><div class="news-date"><strong>${b.date.split(' ')[1]}</strong><span>${b.date.split(' ')[0].toUpperCase()}</span></div></div>
      <div class="nc-body"><div class="nc-meta"><span><i class="bi bi-tag"></i> ${esc(b.cat)}</span><span><i class="bi bi-person"></i> By ${b.author}</span><span><i class="bi bi-chat-square"></i> ${b.comments} Comments</span></div>
      <h3>${esc(b.title)}</h3><span class="read-more">Read More <i class="bi bi-arrow-right"></i></span></div></a>`).join('');
    initReveal(el);
  };

  /* ---------- team / testimonials / brands / instagram / categories ---------- */
  comps.team = el => {
    el.innerHTML = `<div class="car-track team-track">${EB.team.map(([n, r, im]) => `
      <div class="team-card"><div class="team-img"><img src="./Images/team/${im}" alt="${n}" loading="lazy"><div class="team-social"><a href="#"><i class="bi bi-facebook"></i></a><a href="#" class="on"><i class="bi bi-twitter"></i></a><a href="#"><i class="bi bi-pinterest"></i></a><a href="#"><i class="bi bi-instagram"></i></a></div></div>
      <div class="team-info"><h4>${n}</h4><span>${r}</span></div></div>`).join('')}</div>
      <button class="car-arrow prev" data-car="prev" aria-label="Previous"><i class="bi bi-arrow-left"></i></button><button class="car-arrow next" data-car="next" aria-label="Next"><i class="bi bi-arrow-right"></i></button>`;
    EB.carousel(el);
  };
  comps.testimonials = el => {
    const start = +el.dataset.start || 0;
    el.innerHTML = EB.testimonials.slice(start, start + (+el.dataset.limit || 6)).map(([n, r, im, tx]) => `
      <div class="tcard"><i class="bi bi-quote q"></i><p>${esc(tx)}</p>
      <div class="tc-user"><img src="./Images/customers/${im}" onerror="this.onerror=null;this.src='./Images/${im}'" alt="${n}" loading="lazy"><div><b>${n}</b><span>${r}</span></div><span class="tc-stars">★★★★★</span></div></div>`).join('');
  };
  comps.brands = el => { el.innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<div class="brand-logo"><img src="./Images/brands/brand-${i}.png" alt="Brand ${i}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:['steps','MANGO','food','FOOD','BOOK·OFF','G Series'][${i - 1}]}))"></div>`).join(''); };
  comps.instagram = el => { el.innerHTML = EB.galleryPhotos.slice(0, 6).map((src, i) => `<a href="#" class="ig-item"><img src="${src}" data-fallback="./Images/instagram${i + 1}.png" alt="Instagram ${i + 1}" loading="lazy"><i class="bi bi-instagram"></i></a>`).join(''); };
  comps.topcats = el => {
    const cats = EB.categories;
    el.innerHTML = `<button class="car-arrow prev" data-car="prev" aria-label="Previous"><i class="bi bi-arrow-left"></i></button><div class="car-track">${cats.map((c, i) => `
      <a href="shop.html?cat=${c.key}" class="topcat ${i === 0 && el.dataset.first ? 'active' : ''}"><span class="tc-ico"><img src="${EB.categoryPhotos[c.key]}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{className:'bi ${c.icon}'}))"></span><b>${c.label}</b><small>${products.filter(p => p.category === c.key).length * 20 + 20} Products</small></a>`).join('')}</div>
      <button class="car-arrow next" data-car="next" aria-label="Next"><i class="bi bi-arrow-right"></i></button>`;
    EB.carousel(el);
  };
  comps.catgrid = el => {
    const extra = [['Fresh Fruit', 'Fruit'], ['Fresh Vegetables', 'Vegetable'], ['Meat & Fish', 'Meat'], ['Snacks', 'Breakfast'], ['Beverages', 'Drinks'], ['Beauty & Health', 'Other'], ['Bread & Bakery', 'Breakfast'], ['Baking Needs', 'Other'], ['Cooking', 'Other'], ['Diabetic Food', 'Other'], ['Dish Detergents', 'Other'], ['Oil', 'Other']];
    el.innerHTML = extra.map(([l, k], i) => `<a href="shop.html?cat=${k}" class="catg ${i === 1 ? 'active' : ''}"><span class="tc-ico"><i class="bi ${(EB.categories.find(c => c.key === k) || {}).icon || 'bi-basket'}"></i></span><b>${l}</b></a>`).join('');
  };

  /* ---------- video with play overlay ---------- */
  comps.video = root => {
    const v = $('video', root), btn = $('.video-play', root); if (!v) return;
    const play = () => v.play().then(() => root.classList.add('playing')).catch(() => { });
    btn?.addEventListener('click', e => { e.stopPropagation(); play(); });
    v.addEventListener('pause', () => root.classList.remove('playing'));
    v.addEventListener('play', () => root.classList.add('playing'));
    v.addEventListener('click', () => v.paused ? play() : v.pause());
    v.addEventListener('error', () => root.classList.add('no-video'));
  };

  /* ---------- sidebar categories (home 2) ---------- */
  comps.sidecats = el => {
    el.innerHTML = EB.categories.map((c, i) => `<a href="shop.html?cat=${c.key}" class="${i === 1 ? 'active' : ''}"><i class="bi ${c.icon}"></i>${c.label}</a>`).join('') + '<a href="shop.html"><i class="bi bi-grid"></i>View All Category</a>';
  };

  /* ---------- boot ---------- */
  $$('[data-comp]').forEach(el => { (el.dataset.comp.split(' ')).forEach(n => comps[n] && comps[n](el)); });
  initReveal();
  EB.comps = comps;
})();
