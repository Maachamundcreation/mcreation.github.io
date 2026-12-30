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

    function occasionOf(p) {
      if (p.occasion) return [String(p.occasion).toLowerCase()];
      const f = (p.fabric || "").toLowerCase(), o = [];
      if (/chanderi|silk|georgette/.test(f) || p.price >= 899) o.push("festive");
      if (/cotton/.test(f)) { o.push("daily"); o.push("office"); }
      if (p.category === "tops") o.push("daily");
      if (!o.length) o.push("daily");
      return o;
    }
    function renderCollectionPage(mode) {
      const titles = { kurtis: "Kurta Sets", tops: "Women Tops", "new-arrivals": "New Arrivals", coord: "Co-ord Sets", festive: "Festive Wear", sale: "Sale" };
      let title = titles[mode] || "All Collection";
      let items = [...PRODUCTS];
      if (mode === "kurtis") items = items.filter(p => p.category !== "tops");
      if (mode === "tops") items = items.filter(p => p.category === "tops");
      if (mode === "new-arrivals") items = items.slice().reverse();
      if (mode === "coord") items = items.filter(p => /co-?ord|set/i.test(p.name + " " + (p.setIncludes || "")) || p.category === "kurtis");
      if (mode === "festive") items = items.filter(p => occasionOf(p).includes("festive"));
      if (mode === "sale") items = items.filter(p => Number(p.mrp) > Number(p.price));
      const allColors = [...new Set(PRODUCTS.flatMap(p => (p.colors || []).map(c => c.split(" ")[0])))];
      const allFabrics = [...new Set(PRODUCTS.map(p => (p.fabric || "").replace(/^(Premium|Pure Breathable|Soft|Breathable)\s+/i, "").trim()).filter(Boolean))];
      if (state.sizeFilter !== "ALL") items = items.filter(p => p.sizes.some(sz => sz.split(" ")[0] === state.sizeFilter));
      if (state.priceFilter === "u499") items = items.filter(p => p.price < 499);
      if (state.priceFilter === "u999") items = items.filter(p => p.price < 999);
      if (state.priceFilter === "499-999") items = items.filter(p => p.price >= 499 && p.price <= 999);
      if (state.priceFilter === "1000plus") items = items.filter(p => p.price >= 1000);
      if (state.colorFilter !== "ALL") items = items.filter(p => (p.colors || []).some(c => c.split(" ")[0] === state.colorFilter));
      if (state.fabricFilter !== "ALL") items = items.filter(p => (p.fabric || "").toLowerCase().includes(state.fabricFilter.toLowerCase()));
      if (state.occasionFilter !== "ALL") items = items.filter(p => occasionOf(p).includes(state.occasionFilter));
      if (state.sortBy === "low") items.sort((a, b) => a.price - b.price);
      if (state.sortBy === "high") items.sort((a, b) => b.price - a.price);
      if (state.sortBy === "newest") items = items.slice().reverse();
      if (state.sortBy === "popular") items.sort((a, b) => (b.featured === false ? 0 : 1) - (a.featured === false ? 0 : 1));
      const sel = (field, opts) => `<select class="form-select filter-sel" onchange="state.${field}=this.value; render();">${opts.map(([v, l]) => `<option value="${v}" ${state[field] === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
      return `
        <div class="container">
          <div class="section-head">
            <div><div class="rack-eyebrow">${STORE_CONFIG.brandName}</div><h2>${title}</h2></div>
          </div>
          <div class="filter-bar">
            ${sel("sizeFilter", [["ALL","All Sizes"],["XS","XS"],["S","S"],["M","M"],["L","L"],["XL","XL"],["XXL","XXL"],["3XL","3XL"]])}
            ${sel("priceFilter", [["ALL","All Prices"],["u499","Under ₹499"],["u999","Under ₹999"],["499-999","₹499 – ₹999"],["1000plus","₹1000+"]])}
            ${sel("colorFilter", [["ALL","All Colours"], ...allColors.map(c => [c, c])])}
            ${sel("fabricFilter", [["ALL","All Fabrics"], ...allFabrics.map(f => [f, f]), ["Rayon","Rayon"],["Georgette","Georgette"]])}
            ${sel("occasionFilter", [["ALL","All Occasions"],["daily","Daily Wear"],["office","Office Wear"],["festive","Festive Wear"]])}
            ${sel("sortBy", [["featured","Featured"],["low","Price: Low to High"],["high","Price: High to Low"],["newest","Newest First"],["popular","Most Popular"]])}
          </div>
          ${items.length ? `<div class="product-grid">${items.map(renderProductCard).join("")}</div>`
            : `<div class="panel-card" style="text-align:center; padding:36px 16px;"><h3>No products found</h3><p style="color:var(--muted); margin:8px 0 14px;">Aa filter ma atyare product nathi. Bijo filter try karo.</p><button class="cta-accent" onclick="state.sizeFilter=state.priceFilter=state.colorFilter=state.fabricFilter=state.occasionFilter='ALL'; render();">Clear Filters</button></div>`}
        </div>
      `;
    }
