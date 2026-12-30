/* ===== PAGE 1 - HOME (Interactive Rack) ===== */
    let rackScrollTimer = null;

    function selectRackItem(index) {
      const R = rackItems();
      if (!R.length) return;
      state.activeRackIndex = (index + R.length) % R.length;
      updateSpotlightOnly();
      requestAnimationFrame(() => {
        const activeEl = document.getElementById(`rack-slot-${state.activeRackIndex}`);
        if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    }

    function handleRackScroll(trackEl) {
      clearTimeout(rackScrollTimer);
      rackScrollTimer = setTimeout(() => {
        const slots = Array.from(trackEl.querySelectorAll(".hanger-slot"));
        if (!slots.length) return;
        const centerX = trackEl.getBoundingClientRect().left + trackEl.offsetWidth / 2;
        let closestIdx = 0, minDist = Infinity;
        slots.forEach((slot, idx) => {
          const rect = slot.getBoundingClientRect();
          const dist = Math.abs(centerX - (rect.left + rect.width / 2));
          if (dist < minDist) { minDist = dist; closestIdx = idx; }
        });
        if (closestIdx !== state.activeRackIndex) { state.activeRackIndex = closestIdx; updateSpotlightOnly(); }
      }, 90);
    }

    function updateSpotlightOnly() {
      const R = rackItems();
      const activeProduct = R[state.activeRackIndex] || R[0];
      document.querySelectorAll(".hanger-slot").forEach((el, idx) => el.classList.toggle("active", idx === state.activeRackIndex));
      const spotEl = document.getElementById("spotlightContainer");
      if (spotEl && activeProduct) spotEl.innerHTML = buildSpotlightHTML(activeProduct, state.activeRackIndex);
    }

    /* ===== NAVU BUY CARD: swipe thay tyare product pramane badlay ===== */
    function rackSelectedSize(p) {
      state.rackSizes = state.rackSizes || {};
      return state.rackSizes[p.id] || p.sizes[1] || p.sizes[0];
    }
    function rackPickSize(productId, i) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (!p) return;
      state.rackSizes = state.rackSizes || {};
      state.rackSizes[productId] = p.sizes[i];
      const R = rackItems();
      const spotEl = document.getElementById("spotlightContainer");
      if (spotEl) spotEl.innerHTML = buildSpotlightHTML(R[state.activeRackIndex] || R[0], state.activeRackIndex, true);
    }
    function rackAddBag(productId) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (p) addToCart(productId, rackSelectedSize(p));
    }
    function rackBuyNow(productId) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (!p) return;
      const before = state.cart.reduce((s, i) => s + i.qty, 0);
      addToCart(productId, rackSelectedSize(p));
      if (state.cart.reduce((s, i) => s + i.qty, 0) > before) { closeCartDrawer(); navigate('checkout'); }
    }

    function buildSpotlightHTML(p, idx, noAnim) {
      const gIdx = PRODUCTS.findIndex(x => x.id === p.id);
      const stk = Number(p.stock ?? 10);
      const price = Number(p.price), mrp = Number(p.mrp) || price;
      const off = mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
      const save = Math.max(0, mrp - price);
      const sel = rackSelectedSize(p);
      const minItems = (typeof STORE_CONFIG !== "undefined" && STORE_CONFIG.freeShippingMinItems) || 2;
      const stockLine = stk <= 0
        ? `<span class="sp-stock out">Sold Out</span>`
        : stk <= 4
          ? `<span class="sp-stock low">🔥 Only ${stk} left - selling fast</span>`
          : `<span class="sp-stock">● In stock - ready to ship</span>`;
      return `
        <div class="spot-card ${noAnim ? '' : 'spot-in'}">
          <div class="sp-grab"></div>
          <div class="sp-top">
            <div class="sp-title" onclick="openBigModal(${gIdx})">
              <h3>${escapeHtml(p.name)}</h3>
              <div class="sp-fabric">${p.fabric || ''}${p.setIncludes ? ' • ' + p.setIncludes : ''}</div>
            </div>
            ${off ? `<div class="sp-off"><b>${off}%</b><span>OFF</span></div>` : ''}
          </div>

          <div class="sp-priceRow">
            <span class="sp-price">₹${price}</span>
            ${mrp > price ? `<span class="sp-mrp">₹${mrp}</span>` : ''}
            ${save ? `<span class="sp-save">You save ₹${save}</span>` : ''}
          </div>

          <div class="sp-sizeRow">
            <span class="sp-label">Size</span>
            <div class="sp-sizes">
              ${p.sizes.map((sz, i) => `<button class="size-chip ${sz === sel ? 'on' : ''}" onclick="rackPickSize('${p.id}', ${i})">${sz.split(' ')[0]}</button>`).join("")}
            </div>
            <button class="sp-chart" onclick="openSizeModal()">Size chart</button>
          </div>

          <div class="sp-info">
            ${stockLine}
            <span class="sp-deal">Buy ${minItems} = FREE delivery</span>
          </div>

          <div class="sp-actions">
            <button class="btn-bag" ${stk <= 0 ? 'disabled' : ''} onclick="rackAddBag('${p.id}')">Add to Bag</button>
            <button class="btn-buy" ${stk <= 0 ? 'disabled' : ''} onclick="rackBuyNow('${p.id}')">${stk <= 0 ? 'Sold Out' : 'Buy Now'}</button>
          </div>

          <div class="sp-trust"><span>Prepaid UPI</span><span>Easy Exchange</span><span>WhatsApp Slip</span></div>
        </div>
      `;
    }

    function renderHome() {
      const R = rackItems();
      if (state.activeRackIndex >= R.length) state.activeRackIndex = 0;
      const activeProduct = R[state.activeRackIndex] || R[0];
      return `
        <section class="rack-hero">
          <div class="rack-header">
            <div class="rack-eyebrow">${STORE_CONFIG.rackEyebrow || 'Curated Ethnic Wardrobe'}</div>
            <h1 class="rack-title">${STORE_CONFIG.rackHeading || 'Ladies Kurtis & Tops Rack'}</h1>
            <div class="rack-hint">Tap any kurti on the hanger to view big &amp; zoom</div>
          </div>

          <div class="new-arrivals">NEW ARRIVALS</div>

          <div class="rack-stage">
            <div class="rod-cap-left"></div>
            <div class="steel-rod"></div>
            <div class="rod-cap-right"></div>
            <button class="rack-arrow left" onclick="selectRackItem(state.activeRackIndex - 1)" aria-label="Previous">‹</button>
            <button class="rack-arrow right" onclick="selectRackItem(state.activeRackIndex + 1)" aria-label="Next">›</button>

            <div class="hangers-track" onscroll="handleRackScroll(this)">
              ${R.map((p, idx) => `
                <div id="rack-slot-${idx}" class="hanger-slot ${idx === state.activeRackIndex ? 'active' : ''}" onclick="rackTap(${idx}, ${PRODUCTS.findIndex(x => x.id === p.id)})">
                  <div class="garment-wrap">
                    <img src="${resolveRealImageSrc(p.image)}" onerror="handleImgError(this, '${p.image}')" alt="${escapeHtml(p.name)}" />
                    ${rackTagHTML(p)}
                    ${Number(p.stock ?? 10) <= 0 ? `<span class="sold-out-ribbon">Out of Stock</span>` : ''}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="hero-shopnow"><button class="cta-accent" onclick="navigate('collections')">Shop Now</button></div>
          <div id="spotlightContainer">${activeProduct ? buildSpotlightHTML(activeProduct, state.activeRackIndex) : ''}</div>

          <div class="marquee-bar">
            <div class="marquee-inner">
              ${STORE_CONFIG.marqueeText} &nbsp;•&nbsp;
              ${STORE_CONFIG.marqueeText} &nbsp;•&nbsp;
            </div>
          </div>
        </section>

        <div class="container">

          <div class="section-head premium-head"><div><div class="rack-eyebrow">Find Your Style</div><h2>Shop by Category</h2></div></div>
          <div class="cat-grid">
            <button class="cat-card" onclick="shopPreset('occasion','daily')"><strong>Daily Wear</strong><span>Roz mate soft ane comfortable</span></button>
            <button class="cat-card" onclick="shopPreset('occasion','office')"><strong>Office Wear</strong><span>Smart ane neat look</span></button>
            <button class="cat-card" onclick="navigate('kurtis')"><strong>Long Kurtis</strong><span>Kurta sets collection</span></button>
            <button class="cat-card" onclick="navigate('tops')"><strong>Short Tops</strong><span>Women tops collection</span></button>
            <button class="cat-card" onclick="navigate('tops')"><strong>Tunics</strong><span>Halka ane stylish tops</span></button>
          </div>

          <div class="section-head"><h2>Reels</h2></div>
          ${renderReels()}

          <div class="section-head premium-head">
            <div>
              <div class="rack-eyebrow">Handpicked For You</div>
              <h2>Bestselling Kurtis</h2>
            </div>
            <button class="link-subtle" onclick="navigate('collections')">View All →</button>
          </div>
          <div class="product-grid">${PRODUCTS.map(renderProductCard).join("")}</div>


          <div class="section-head premium-head">
            <div><div class="rack-eyebrow">Just Landed</div><h2>New Arrivals</h2></div>
            <button class="link-subtle" onclick="navigate('new-arrivals')">View All →</button>
          </div>
          <div class="product-grid">${[...PRODUCTS].reverse().slice(0, 4).map(renderProductCard).join("")}</div>

          <div class="section-head premium-head"><div><div class="rack-eyebrow">Quick Shop</div><h2>Shop by Budget / Fabric</h2></div></div>
          <div class="shortcut-row">
            <button class="shortcut-chip" onclick="shopPreset('price','u499')">Under ₹499</button>
            <button class="shortcut-chip" onclick="shopPreset('price','u999')">Under ₹999</button>
            <button class="shortcut-chip" onclick="shopPreset('fabric','Cotton')">Cotton</button>
            <button class="shortcut-chip" onclick="shopPreset('fabric','Rayon')">Rayon</button>
            <button class="shortcut-chip" onclick="shopPreset('fabric','Georgette')">Georgette</button>
          </div>

          <div class="trust-bar">
            <span>✓ Cash on Delivery Available</span>
            <span>✓ Easy Size Exchange</span>
            <span>✓ Prepaid UPI (GPay / PhonePe / Paytm)</span>
            <span>✓ Buy 2, Free Delivery</span>
          </div>

          <section class="reviews-sec">
            <div class="rack-eyebrow">Customer Love</div>
            <h2>Customer Reviews</h2>
            <p>Customer reviews coming soon — tamaro order male pachhi tamaro abhipray WhatsApp par moklo, ahi mukisu.</p>
          </section>

          <section class="how-order">
            <div class="rack-eyebrow">Simple &amp; Safe</div>
            <h2>How To Order</h2>
            <div class="how-grid">
              <div class="how-step"><span class="how-num">1</span><strong>Choose Your Kurti</strong><p>Pick your favourite design and size from the rack.</p></div>
              <div class="how-step"><span class="how-num">2</span><strong>Pay By UPI</strong><p>Secure prepaid payment via GPay, PhonePe or Paytm.</p></div>
              <div class="how-step"><span class="how-num">3</span><strong>Confirm On WhatsApp</strong><p>Send your order slip and payment screenshot for instant confirmation.</p></div>
            </div>
          </section>

          <section class="promise-band">
            <h2>The M CREATION Promise</h2>
            <p>Breathable fabrics, honest prices and easy size exchange — every kurti is checked before dispatch, so what you see is what you wear.</p>
            <div class="promise-points">
              <span>✓ Quality Checked</span>
              <span>✓ Buy 2, Free Delivery</span>
              <span>✓ Easy Size Exchange</span>
            </div>
            <button class="cta-accent promise-cta" onclick="navigate('collections')">Shop The Collection</button>
          </section>
        </div>
      `;
    }


    /* ===== 3D RACK: kapda rod par tingela, vachvalo samne, baki side ma fari jay (real rack jevu) ===== */
    function rackTagHTML(p) {
      const stk = Number(p.stock ?? 10);
      let t = "";
      if (stk <= 0) t = "";
      else if (stk <= 4) t = `ONLY ${stk} LEFT`;
      else if (Number(p.mrp) > Number(p.price)) t = `-${Math.round((1 - Number(p.price) / Number(p.mrp)) * 100)}%`;
      return t ? `<span class="hang-tag">${t}</span>` : "";
    }

    function rackTap(idx, gIdx) {
      if (idx === state.activeRackIndex) openBigModal(gIdx);
      else selectRackItem(idx);
    }

    function updateRackRotation(track) {
      const slots = track.querySelectorAll(".hanger-slot");
      if (slots.length < 1) return;
      const tr = track.getBoundingClientRect();
      const cx = tr.left + tr.width / 2;
      const cs = getComputedStyle(slots[0]);
      const spacing = (slots[0].offsetWidth + (parseFloat(cs.marginRight) || 0)) || 140;
      let best = 0, bestD = Infinity;
      slots.forEach((slot, i) => {
        // layout-based center (rotation thi bounding rect badlay che)
        const center = tr.left - track.scrollLeft + slot.offsetLeft - track.offsetLeft + slot.offsetWidth / 2;
        const off = (center - cx) / spacing;               // -1 = ek slot dabe, +1 = ek slot jamne
        if (Math.abs(off) < bestD) { bestD = Math.abs(off); best = i; }
        const a = Math.min(Math.abs(off), 3);
        // Video jevu rail: vachche product saame (front), side ma jay em adhu (side profile) thai jay,
        // ane valeli rod par vachche niche, side ma upar chadhtu jay.
        const rot = Math.max(-80, Math.min(80, -off * 78));
        const sc = 0.98 - 0.05 * Math.min(a, 2);
        const ty = -2 - Math.min(40, a * a * 13);
        slot.style.transform = `translateY(${ty.toFixed(1)}px) rotateY(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        slot.style.zIndex = String(100 - Math.round(a * 10));
        slot.style.opacity = String(Math.max(0.9, 1 - 0.04 * a).toFixed(2));
      });
      if (best !== state.activeRackIndex) { state.activeRackIndex = best; updateSpotlightOnly(); }
    }

    (function rackLoop() {
      let lastT = null, lastKey = "", lastDims = "";
      function tick() {
        const t = document.querySelector(".hangers-track");
        if (t) {
          if (t !== lastT) {
            lastT = t; lastKey = "";
            rackRevealWhenReady(t);
            rackFitHero();
            const a = document.getElementById(`rack-slot-${state.activeRackIndex}`);
            if (a && state.activeRackIndex > 0) t.scrollLeft = a.offsetLeft - t.offsetLeft - (t.clientWidth - a.offsetWidth) / 2;
          }
          const dims = t.clientWidth + "x" + t.clientHeight;
          if (dims !== lastDims) { lastDims = dims; rackFitHero(); }
          const key = t.scrollLeft + "|" + t.clientWidth + "|" + t.children.length;
          if (key !== lastKey) { lastKey = key; updateRackRotation(t); }
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })();


    /* Page khulti vakhte checkerboard/adhuru dekhay nahi: badhi photo decode thay pachi j rack fade-in thay */
    function rackRevealWhenReady(track) {
      track.classList.remove("rack-ready");
      const imgs = Array.from(track.querySelectorAll("img"));
      const wait = imgs.map(img => (img.decode ? img.decode().catch(() => {}) : new Promise(r => { if (img.complete) r(); else { img.onload = img.onerror = r; } })));
      const show = () => requestAnimationFrame(() => requestAnimationFrame(() => track.classList.add("rack-ready")));
      let done = false;
      const go = () => { if (!done) { done = true; show(); } };
      Promise.all(wait).then(go);
      setTimeout(go, 6000); // internet dhimu hoy to pan atkay nahi
    }


    /* hero ni height = screen minus upar no banner/header (game te device ma exact) */
    function rackFitHero() {
      const h = document.querySelector(".rack-hero");
      if (!h) return;
      const top = h.getBoundingClientRect().top + (window.scrollY || 0);
      h.style.setProperty("--top-h", Math.max(0, Math.round(top)) + "px");
      const t = h.querySelector(".hangers-track");
      if (!t) return;
      // kapda ni width = available height pramane, jethi kurti hamesha poori jagya bhare (upar-neeche khali na rahe)
      const availH = t.clientHeight - 12;
      let w = Math.round(availH * 0.55);
      w = Math.max(200, Math.min(w, 470, Math.round(t.clientWidth * 0.9)));
      const old = parseInt(h.style.getPropertyValue("--slot-w")) || 0;
      if (Math.abs(old - w) >= 2) {
        h.style.setProperty("--slot-w", w + "px");
        const a = document.getElementById(`rack-slot-${state.activeRackIndex}`);
        if (a) t.scrollLeft = a.offsetLeft - t.offsetLeft - (t.clientWidth - a.offsetWidth) / 2;
      }
    }
    let __rackW = window.innerWidth;
    window.addEventListener("resize", () => { if (window.innerWidth !== __rackW) { __rackW = window.innerWidth; rackFitHero(); } });
    window.addEventListener("orientationchange", () => setTimeout(rackFitHero, 250));


    /* ===== MOST POPULAR REELS: 3D adhdhu-gol (half ring), video aapo-aap chale ===== */
    /* REELS list admin panel (🎬 Reels tab) thi store-data.json ma aave che, ahi code ma kai lakhvanu nathi. */
    let _rl = { i: 0, pause: 0, x: null, moved: false };

    function reelYid(x) { const m = String(x).match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([\w-]{11})/); return m ? m[1] : String(x); }
    function reelYT(c, on) {
      const f = c.querySelector(".rl-yt"); if (!f) return;
      if (on && f.dataset.live !== "1") { f.dataset.live = "1"; const id = f.dataset.yt; f.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&modestbranding=1&rel=0&enablejsapi=1`; }
      else if (!on && f.dataset.live === "1") { f.dataset.live = "0"; f.classList.remove("on"); f.src = "about:blank"; }
    }
    function reelYSound(c, on) { const f = c.querySelector(".rl-yt"); if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: "command", func: on ? "unMute" : "mute", args: [] }), "*"); }

    function reelItems() {
      return REELS.map((r, i) => ({ ...r, i, p: PRODUCTS.find(x => x.id === r.product) || {} }));
    }
    function reelPos(i, n) { const h = Math.floor(n / 2); return ((i - _rl.i + n + h) % n) - h; }
    function reelCardCss(d) {
      const a = Math.abs(d);
      return `transform:rotateY(${d * 36}deg) translateZ(calc(var(--rw)*1.6)) scale(${d ? 1 : 1.07});opacity:${a > 2 ? 0 : 1 - a * 0.18};filter:brightness(${1 - a * 0.2});z-index:${10 - a};pointer-events:${a > 2 ? "none" : "auto"}`;
    }

    function renderReels() {
      const items = reelItems(), n = items.length;
      if (!n) return "";
      if (_rl.i >= n) _rl.i = 0;
      return `<div class="rl-sec">
        <div class="rl-stage" onpointerdown="reelDown(event)" onpointerup="reelUp(event)" onpointercancel="reelUp(event)">
          <div class="rl-ring" id="rlRing">${items.map(it => {
            const d = reelPos(it.i, n);
            return `<div class="rl-card ${d === 0 ? "c" : ""}" data-i="${it.i}" style="${reelCardCss(d)}" onclick="reelTap(${it.i})">
              ${it.youtube
                ? `<iframe class="rl-yt" data-yt="${reelYid(it.youtube)}" allow="autoplay; encrypted-media" tabindex="-1" onload="if(this.dataset.live==='1')this.classList.add('on')"></iframe>`
                : `<video src="${String(it.video).replace(/"/g, "%22")}" muted loop playsinline autoplay preload="metadata" onplaying="this.classList.add('on')" onerror="this.remove()"></video>`}
</div>`;
          }).join("")}</div>
          <div class="rl-floor"></div>
        </div><img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" onload="reelApply()" style="display:none" alt=""></div>`;
    }

    function reelApply() {
      const ring = document.getElementById("rlRing"); if (!ring) return;
      const cards = [...ring.children], n = cards.length;
      cards.forEach(c => {
        const i = +c.dataset.i, d = reelPos(i, n), v = c.querySelector("video");
        c.style.cssText = reelCardCss(d); c.classList.toggle("c", d === 0);
        reelYT(c, Math.abs(d) <= 1);
        if (d !== 0) { c.classList.remove("snd"); if (v) v.muted = true; }
        if (v) { if (Math.abs(d) <= 1) v.play().catch(() => {}); else v.pause(); }
      });
    }
    function reelGo(k) { const n = REELS.length; _rl.i = ((k % n) + n) % n; reelApply(); }
    function reelDown(e) { _rl.x = e.clientX; _rl.moved = false; }
    function reelUp(e) {
      if (_rl.x == null) return;
      const dx = e.clientX - _rl.x; _rl.x = null;
      if (Math.abs(dx) > 40) { _rl.moved = true; _rl.pause = Date.now() + 8000; reelGo(_rl.i + (dx < 0 ? 1 : -1)); setTimeout(() => (_rl.moved = false), 80); }
    }
    function reelTap(i) {
      if (_rl.moved) return;
      _rl.pause = Date.now() + 8000;
      if (i !== _rl.i) return reelGo(i);
      const rr = REELS[i];
      if (rr && rr.product && PRODUCTS.some(x => x.id === rr.product)) { navigate('product', rr.product); return; }
      /* sound hamesha off j rese */
    }
    /* Reel aakhi puri thay pachhi j next reel aave, vachche rotate nahi thay */
    window.addEventListener("message", (e) => {
      try {
        const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (d && d.event === "onStateChange" && d.info === 0) reelGo(_rl.i + 1);
      } catch (err) {}
    });
    setInterval(() => {
      const ring = document.getElementById("rlRing"); if (!ring) return;
      const r = ring.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || document.hidden) { ring.querySelectorAll("video").forEach(v => v.pause()); [...ring.children].forEach(c => reelYT(c, false)); return; }
      reelApply();
      const cv = ring.querySelector(".rl-card.c video");
      if (cv && cv.duration && cv.currentTime >= cv.duration - 0.3) reelGo(_rl.i + 1);
      const f = ring.querySelector(".rl-card.c .rl-yt");
      if (f && f.contentWindow && f.dataset.live === "1") f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "rl" }), "*");
    }, 1000);
