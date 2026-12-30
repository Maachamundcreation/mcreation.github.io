/* ===== SHARED: big zoom popup of a product ===== */
    // Home rack ma fakt te product j aave jene admin ma "Home rack" ON kari hoy
    function rackItems() {
      const f = PRODUCTS.filter(p => p.featured !== false);
      return f.length ? f : PRODUCTS;
    }

    function openBigModal(index) {
      if (!PRODUCTS.length) return;
      state.bigModalIndex = (index + PRODUCTS.length) % PRODUCTS.length;
      const rpos = rackItems().findIndex(x => x.id === PRODUCTS[state.bigModalIndex].id);
      if (rpos >= 0) state.activeRackIndex = rpos;
      state.bigModalZoomed = false;
      state.bigPhotoIdx = 0;
      const p = PRODUCTS[state.bigModalIndex];
      state.bigModalSize = p.sizes[1] || p.sizes[0];
      const activeEl = document.getElementById(`rack-slot-${state.activeRackIndex}`);
      if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      updateSpotlightOnly();
      renderBigModal();
      document.getElementById("bigProductOverlay").classList.add("open");
      lockPageScroll();
    }
    function bigPhotoGo(dir) {
      const p = PRODUCTS[state.bigModalIndex]; if (!p) return;
      const photos = [p.image, ...(p.images || [])];
      state.bigPhotoIdx = ((state.bigPhotoIdx || 0) + dir + photos.length) % photos.length;
      const img = document.querySelector("#bigZoomStage img");
      if (img) img.src = resolveRealImageSrc(photos[state.bigPhotoIdx]);
    }
    function bigPhotoSet(i) {
      const p = PRODUCTS[state.bigModalIndex]; if (!p) return;
      const photos = [p.image, ...(p.images || [])];
      state.bigPhotoIdx = i;
      const img = document.querySelector("#bigZoomStage img");
      if (img) img.src = resolveRealImageSrc(photos[i]);
    }

    /* Popup khulo hoy tyare pachhad nu page scroll na thay (phone par overflow:hidden puratu nathi) */
    let _bigScrollY = 0;
    function lockPageScroll() {
      if (document.body.classList.contains("ch-lock")) return;
      _bigScrollY = window.scrollY;
      document.body.style.top = -_bigScrollY + "px";
      document.documentElement.classList.add("ch-lock");
      document.body.classList.add("ch-lock");
      document.getElementById("bigProductSheet").style.overscrollBehavior = "contain";
    }

    function closeBigModal() {
      const ov = document.getElementById("bigProductOverlay");
      if (!ov.classList.contains("open")) return;
      ov.classList.remove("open");
      document.documentElement.classList.remove("ch-lock");
      document.body.classList.remove("ch-lock");
      document.body.style.top = "";
      window.scrollTo({ top: _bigScrollY, behavior: "instant" });
      state.bigModalZoomed = false;
    }

    function toggleBigZoom() {
      state.bigModalZoomed = !state.bigModalZoomed;
      const stage = document.getElementById("bigZoomStage");
      const hint = document.getElementById("bigZoomHint");
      if (stage) stage.classList.toggle("zoomed", state.bigModalZoomed);
      if (hint) hint.textContent = state.bigModalZoomed ? "Tap to Reset" : "Tap Image to Zoom";
    }

    function renderBigModal() {
      const sheet = document.getElementById("bigProductSheet");
      const p = PRODUCTS[state.bigModalIndex] || PRODUCTS[0];
      if (!p) return;
      if (!state.bigModalSize || !p.sizes.includes(state.bigModalSize)) state.bigModalSize = p.sizes[1] || p.sizes[0];
      const inStock = Number(p.stock ?? 10) > 0;
      const imgSrc = resolveRealImageSrc(p.image);

      sheet.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <span style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.12em; color:var(--gold);">${escapeHtml(p.fabric)}</span>
          <button class="icon-btn" onclick="closeBigModal()" aria-label="Close" style="background:var(--surface-soft);">✕</button>
        </div>

        <div id="bigZoomStage" class="zoom-stage ${state.bigModalZoomed ? 'zoomed' : ''}">
          <button class="zoom-nav-btn prev" onclick="event.stopPropagation(); bigPhotoGo(-1)" aria-label="Previous">‹</button>
          <img src="${imgSrc}" onerror="handleImgError(this, '${p.image}')" alt="${escapeHtml(p.name)}" onclick="toggleBigZoom()" />
          <button class="zoom-nav-btn next" onclick="event.stopPropagation(); bigPhotoGo(1)" aria-label="Next">›</button>
          <span id="bigZoomHint" class="zoom-pill-hint">${state.bigModalZoomed ? 'Tap to Reset' : 'Tap Image to Zoom'}</span>
        </div>
        ${(p.images && p.images.length) ? `<div style="display:flex; gap:8px; flex-wrap:wrap; margin:0 0 12px;">${[p.image, ...p.images].map((g, gi) => `<img src="${resolveRealImageSrc(g)}" onerror="handleImgError(this, '${g}')" onclick="bigPhotoSet(${gi})" style="width:58px; height:76px; object-fit:cover; border-radius:10px; cursor:pointer; border:1px solid var(--border);" />`).join("")}</div>` : ""}

        <h3 style="font-size:23px; font-weight:700; line-height:1.2;">${escapeHtml(p.name)}</h3>
        <div style="display:flex; align-items:center; gap:8px; margin:4px 0 10px; flex-wrap:wrap;">
          <span style="font-size:20px; font-weight:700; color:var(--accent);">₹${p.price}</span>
          <span class="price-mrp">₹${p.mrp}</span>
          <span class="stock-pill ${!inStock ? 'out' : (p.stock <= 4 ? 'low' : '')}" style="margin-left:auto;">
            ${!inStock ? 'Out of Stock' : `In Stock: ${p.stock} pcs`}
          </span>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px;">
          ${p.sizes.map(s => `
            <button class="size-chip ${state.bigModalSize === s ? 'active' : ''}" style="padding:6px 11px; font-size:11.5px;" onclick="state.bigModalSize='${s}'; renderBigModal();">${s}</button>
          `).join("")}
        </div>

        <div style="display:flex; gap:8px;">
          <button class="cta-accent" style="flex:1.4;" ${!inStock ? 'disabled' : ''} onclick="closeBigModal(); addToCart('${p.id}', '${state.bigModalSize}', '${p.colors[0]}')">
            ${inStock ? `Add to Bag — ₹${p.price}` : 'Out of Stock'}
          </button>
          <button class="cta-outline" style="flex:1; padding:11px 12px;" onclick="closeBigModal(); navigate('product', '${p.id}')">Full Details</button>
        </div>
      `;
    }
