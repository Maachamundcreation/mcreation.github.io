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
      addToCart(productId, rackSelectedSize(p));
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
              <h3>${p.name}</h3>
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
                    <img src="${resolveRealImageSrc(p.image)}" onerror="handleImgError(this, '${p.image}')" alt="${p.name}" />
                    ${rackTagHTML(p)}
                    ${Number(p.stock ?? 10) <= 0 ? `<span class="sold-out-ribbon">Out of Stock</span>` : ''}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div id="spotlightContainer">${activeProduct ? buildSpotlightHTML(activeProduct, state.activeRackIndex) : ''}</div>

          <div class="marquee-bar">
            <div class="marquee-inner">
              ${STORE_CONFIG.marqueeText} &nbsp;•&nbsp;
              ${STORE_CONFIG.marqueeText} &nbsp;•&nbsp;
            </div>
          </div>
        </section>

        <div class="container">
          <div class="trust-grid">
            <div class="trust-card"><strong>Buy ${STORE_CONFIG.freeShippingMinItems} Free Delivery</strong><span>₹${STORE_CONFIG.singleItemShipping} for 1 • ₹0 on ${STORE_CONFIG.freeShippingMinItems}+</span></div>
            <div class="trust-card"><strong>Prepaid UPI</strong><span>Instant WhatsApp slip</span></div>
            <div class="trust-card"><strong>Easy Exchange</strong><span>Size / wrong item</span></div>
          </div>

          <div class="section-head">
            <h2>Our Kurti Collection</h2>
            <button class="link-subtle" onclick="navigate('collections')">View All →</button>
          </div>
          <div class="product-grid">${PRODUCTS.map(renderProductCard).join("")}</div>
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
        const rot = Math.max(-72, Math.min(72, -off * 62)); // side na kapda fari jay
        const sc = 1.06 - 0.1 * Math.min(a, 1.5);
        slot.style.transform = `rotateY(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        slot.style.zIndex = String(100 - Math.round(a * 10));
        slot.style.opacity = String(Math.max(0.45, 1 - 0.2 * a).toFixed(2));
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
      setTimeout(go, 2500); // internet dhimu hoy to pan atkay nahi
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
      let w = Math.round(availH * 0.7);
      w = Math.max(190, Math.min(w, 380, Math.round(t.clientWidth * 0.8)));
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
