/* ===== SHARED: one product card + common product-list page (used by Home, All, Kurtis, Tops) ===== */
    function renderProductCard(p) {
      const isWished = state.wishlist.includes(p.id);
      const pIdx = PRODUCTS.findIndex(x => x.id === p.id);
      const stk = Number(p.stock ?? 10);
      const imgSrc = resolveRealImageSrc(p.image);
      return `
        <div class="product-card">
          <div class="card-media" onclick="openBigModal(${pIdx})">
            ${stk <= 0 ? `<span class="card-badge out">Out of Stock</span>` : (stk <= 4 ? `<span class="card-badge">Only ${stk} Left</span>` : '')}
            <button class="wish-btn ${isWished ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist('${p.id}')" aria-label="Wishlist">${isWished ? '♥' : '♡'}</button>
            <img src="${imgSrc}" onerror="handleImgError(this, '${p.image}')" alt="${escapeHtml(p.name)}" loading="lazy" />
          </div>
          <div class="card-body">
            <div>
              <div class="card-fabric">${escapeHtml(p.fabric)} • Stock: ${stk}</div>
              <div class="card-title" onclick="navigate('product', '${p.id}')">${escapeHtml(p.name)}</div>
            </div>
            <div class="card-price-row">
              <div><span class="price-now">₹${p.price}</span><span class="price-mrp">₹${p.mrp}</span></div>
              <button class="quick-add" ${stk <= 0 ? 'disabled style="opacity:0.5"' : ''} onclick="addToCart('${p.id}')">${stk <= 0 ? 'Sold Out' : '+ Add'}</button>
            </div>
          </div>
        </div>
      `;
    }

    function renderCollectionPage(mode) {
      let title = mode === "kurtis" ? "Kurtis Category" : (mode === "tops" ? "Ladies Tops" : "All Collections");
      let items = [...PRODUCTS];
      if (mode === "kurtis") items = items.filter(p => p.category !== "tops");
      if (mode === "tops") items = items.filter(p => p.category === "tops");
      if (state.sizeFilter !== "ALL") items = items.filter(p => p.sizes.some(s => s.startsWith(state.sizeFilter)));
      if (state.sortBy === "low") items.sort((a, b) => a.price - b.price);
      if (state.sortBy === "high") items.sort((a, b) => b.price - a.price);

      return `
        <div class="container">
          <div class="section-head">
            <div><div class="rack-eyebrow">${STORE_CONFIG.brandName}</div><h2>${title}</h2></div>
            <div style="display:flex; gap:8px;">
              <select class="form-select" style="padding:7px 10px; font-size:12.5px;" onchange="state.sizeFilter=this.value; render();">
                <option value="ALL" ${state.sizeFilter==='ALL'?'selected':''}>All Sizes</option>
                <option value="S" ${state.sizeFilter==='S'?'selected':''}>Size S</option>
                <option value="M" ${state.sizeFilter==='M'?'selected':''}>Size M</option>
                <option value="L" ${state.sizeFilter==='L'?'selected':''}>Size L</option>
                <option value="XL" ${state.sizeFilter==='XL'?'selected':''}>Size XL</option>
                <option value="XXL" ${state.sizeFilter==='XXL'?'selected':''}>Size XXL</option>
              </select>
              <select class="form-select" style="padding:7px 10px; font-size:12.5px;" onchange="state.sortBy=this.value; render();">
                <option value="featured" ${state.sortBy==='featured'?'selected':''}>Featured</option>
                <option value="low" ${state.sortBy==='low'?'selected':''}>Price: Low to High</option>
                <option value="high" ${state.sortBy==='high'?'selected':''}>Price: High to Low</option>
              </select>
            </div>
          </div>
          <div class="product-grid">${items.map(renderProductCard).join("")}</div>
        </div>
      `;
    }
