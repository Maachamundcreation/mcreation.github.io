/* ===== EXTRA PAGE - single product detail ===== */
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
                  ${p.sizes.map(s => `<button class="size-chip ${state.selectedSize === s ? 'active' : ''}" onclick="state.selectedSize='${s}'; render();">${s}</button>`).join("")}
                </div>
              </div>
              <div style="display:flex; gap:10px; margin-bottom:16px;">
                <button class="cta-accent" style="flex:1;" ${stk <= 0 ? 'disabled' : ''} onclick="addToCart('${p.id}', '${state.selectedSize}', '${state.selectedColor}')">${stk <= 0 ? 'Out of Stock' : `Add to Bag — ₹${p.price}`}</button>
                <button class="cta-outline" onclick="toggleWishlist('${p.id}')" style="padding:12px 15px;">${isWished ? '♥ Saved' : '♡ Save'}</button>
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
