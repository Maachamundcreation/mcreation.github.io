/* ===== EXTRA PAGE - search results ===== */
    function renderSearchPage() {
      const q = state.searchQuery.trim().toLowerCase();
      const results = q ? PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.fabric.toLowerCase().includes(q) || p.colors.some(c => c.toLowerCase().includes(q))) : PRODUCTS;
      return `
        <div class="container">
          <h2 style="font-size:28px; margin-bottom:12px;">Search Catalogue</h2>
          <input type="search" class="form-input" placeholder="Search by kurti name, Mul Chanderi, Bamboo Cotton, wine, purple..." value="${state.searchQuery}" oninput="state.searchQuery=this.value; render();" style="margin-bottom:20px; background:#fff;" />
          <div style="font-size:12.5px; color:var(--muted); margin-bottom:14px;">Showing ${results.length} product(s)</div>
          <div class="product-grid">${results.map(renderProductCard).join("")}</div>
        </div>
      `;
    }
