/* ===== EXTRA PAGE - single product detail ===== */
    function pdpCheckPin() {
      const v = (document.getElementById("pdpPin")?.value || "").trim();
      const out = document.getElementById("pdpPinMsg");
      if (!/^\d{6}$/.test(v)) { out.textContent = "Sacho 6 ank no pincode nakho."; return; }
      out.textContent = "Delivery " + v + " par male chhe — " + (STORE_CONFIG.deliveryDays || "4-7 Business Days") + ". Cash on Delivery available chhe.";
    }
    function renderProductDetail() {
      const pIdx = PRODUCTS.findIndex(x => x.id === state.selectedProductId);
      if (pIdx < 0) return `<div class="container"><div class="panel-card" style="max-width:560px; margin:40px auto; text-align:center;"><h1 style="font-size:26px; margin-bottom:10px;">Product Not Found</h1><p style="color:var(--muted); margin-bottom:16px;">Aa product website par nathi.</p><button class="cta-accent" onclick="navigate('collections')">All Collection Juo</button></div></div>`;
      const p = PRODUCTS[pIdx];
      if (!state.selectedSize || !p.sizes.includes(state.selectedSize)) state.selectedSize = p.sizes[1] || p.sizes[0];
      if (!state.selectedColor || !p.colors.includes(state.selectedColor)) state.selectedColor = p.colors[0];
      const isWished = state.wishlist.includes(p.id);
      const stk = Number(p.stock ?? 10);

      return `
        <div class="container">
          <button onclick="navigate('home')" style="font-size:13px; color:var(--muted); margin-bottom:14px; font-weight:500;">← Back to Hanger Rack</button>
          <div class="pdp-wrap">
            <div>
            <div class="pdp-image-box" onclick="openBigModal(${pIdx >= 0 ? pIdx : 0})">
              <img src="${resolveRealImageSrc(p.image)}" onerror="handleImgError(this, '${p.image}')" alt="${escapeHtml(p.name)}" />
              <span class="zoom-pill-hint">Tap Image to Enlarge</span>
            </div>
            ${(p.images && p.images.length) ? `<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">${[p.image, ...p.images].map(g => `<img src="${resolveRealImageSrc(g)}" onerror="handleImgError(this, '${g}')" onclick="document.querySelector('.pdp-image-box img').src=this.src" style="width:64px; height:84px; object-fit:cover; border-radius:10px; cursor:pointer; border:1px solid var(--border);" />`).join("")}</div>` : ""}
            ${(typeof REELS !== "undefined" && REELS.find(r => r.product === p.id && r.youtube)) ? `<div class="pdp-video"><iframe src="https://www.youtube.com/embed/${String(REELS.find(r => r.product === p.id).youtube).match(/[\w-]{11}/)?.[0] || ""}?mute=1&playsinline=1" title="Product video" allow="autoplay; encrypted-media" allowfullscreen loading="lazy"></iframe></div>` : ""}
            </div>
            <div>
              <div class="card-fabric">${escapeHtml(p.fabric)}</div>
              <h1 style="font-size:30px; line-height:1.15; margin:4px 0 10px;">${escapeHtml(p.name)}</h1>
              <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px; flex-wrap:wrap;">
                <span style="font-size:24px; font-weight:700; color:var(--accent);">₹${p.price}</span>
                <span style="font-size:15px; color:var(--muted); text-decoration:line-through;">₹${p.mrp}</span>
                <span class="stock-pill ${stk <= 0 ? 'out' : (stk <= 4 ? 'low' : '')}">${stk <= 0 ? 'Out of Stock' : `Available Stock: ${stk} pcs`}</span>
              </div>
              <p style="font-size:13.5px; color:var(--muted); margin-bottom:16px;">${escapeHtml(p.description)}</p>
              <div style="background:var(--bg); border:1px solid var(--border); border-radius:12px; padding:12px; font-size:12.5px; margin-bottom:16px;"><strong>Set Includes:</strong> ${escapeHtml(p.setIncludes)}</div>
              <div style="margin-bottom:14px;">
                <div style="font-size:12px; font-weight:600; color:var(--muted); margin-bottom:7px;">Available Colour(s):</div>
                <div style="display:flex; flex-wrap:wrap; gap:7px;">
                  ${p.colors.map(c => `<button class="color-chip ${state.selectedColor === c ? 'active' : ''}" onclick="state.selectedColor='${c}'; render();">${c}</button>`).join("")}
                </div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="font-size:12px; font-weight:600; color:var(--muted);">Select Size:</span>
                  <button class="link-subtle" onclick="openSizeModal()">Size Chart</button>
                </div>
                <div class="size-grid">
                  ${["XS","S","M","L","XL","XXL","3XL"].map(sz => { const full = p.sizes.find(x => x.split(" ")[0] === sz); return full
                    ? `<button class="size-chip ${state.selectedSize === full ? 'active' : ''}" onclick="state.selectedSize='${full}'; render();">${sz}</button>`
                    : `<button class="size-chip" disabled style="opacity:0.35; text-decoration:line-through;">${sz}</button>`; }).join("")}
                </div>
              </div>
              <div style="display:flex; gap:10px; margin-bottom:16px;">
                <button class="cta-accent" style="flex:1;" ${stk <= 0 ? 'disabled' : ''} onclick="addToCart('${p.id}', '${state.selectedSize}', '${state.selectedColor}')">${stk <= 0 ? 'Out of Stock' : `Add to Bag — ₹${p.price}`}</button>
                <button class="cta-outline" onclick="toggleWishlist('${p.id}')" style="padding:12px 15px;">${isWished ? '♥ Saved' : '♡ Save'}</button>
              </div>
              <div style="display:flex; gap:10px; margin-bottom:16px; flex-wrap:wrap;">
                <button class="cta-accent" style="flex:1;" ${stk <= 0 ? 'disabled' : ''} onclick="addToCart('${p.id}', '${state.selectedSize}', '${state.selectedColor}'); closeCartDrawer(); navigate('checkout');">Buy Now</button>
                <a class="cta-outline" style="flex:1; text-align:center; text-decoration:none;" target="_blank" rel="noopener" href="https://wa.me/918128171610?text=${encodeURIComponent("Namaste, mane aa product vishe mahiti joie chhe: " + p.name + " (₹" + p.price + ")")}">WhatsApp Inquiry</a>
              </div>
              <div class="pdp-details">
                <h3>Product Details</h3>
                <div><span>Fabric</span><strong>${escapeHtml(p.fabric)}</strong></div>
                ${p.sleeve ? `<div><span>Sleeve</span><strong>${escapeHtml(p.sleeve)}</strong></div>` : ""}
                ${p.neck ? `<div><span>Neck Style</span><strong>${escapeHtml(p.neck)}</strong></div>` : ""}
                <div><span>Colour</span><strong>${escapeHtml(p.colors.join(", "))}</strong></div>
                <div><span>Wash Care</span><strong>${escapeHtml(p.washCare || "Gentle wash, shade ma sukavo")}</strong></div>
              </div>
              <div class="pdp-pin">
                <label>Delivery check karo — Pincode nakho</label>
                <div style="display:flex; gap:8px;"><input id="pdpPin" class="form-input" inputmode="numeric" maxlength="6" placeholder="6-digit pincode" /><button class="quick-add" onclick="pdpCheckPin()">Check</button></div>
                <p id="pdpPinMsg"></p>
              </div>
              <div style="font-size:12px; color:var(--muted); line-height:1.7; border-top:1px solid var(--border); padding-top:12px;">
                <div>• <strong>Offer:</strong> Buy any ${STORE_CONFIG.freeShippingMinItems} Kurtis &amp; get FREE Delivery (₹${STORE_CONFIG.singleItemShipping} on single item).</div>
                <div>• <strong>Payment:</strong> Prepaid UPI Only (Instant confirmation).</div>
                <div>• <strong>Exchange:</strong> Only Exchange for size or wrong/damaged product (360° unboxing video required).</div>
              </div>
            </div>
          </div>
        </div>
      `;
    }
