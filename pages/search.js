/* ===== EXTRA PAGE - search results ===== */
    function searchResults() {
      const q = state.searchQuery.trim().toLowerCase();
      return q ? PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || (p.fabric||"").toLowerCase().includes(q) || (p.colors||[]).some(c => c.toLowerCase().includes(q))) : PRODUCTS;
    }
    function updateSearchResults() {
      const results = searchResults();
      const count = document.getElementById("searchCount");
      const grid = document.getElementById("searchGrid");
      if (count) count.textContent = "Showing " + results.length + " product(s)";
      if (grid) grid.innerHTML = results.length ? results.map(renderProductCard).join("") : '<p style="color:var(--muted); font-size:14px;">No product found. Biju naam try karo.</p>';
    }
    function renderSearchPage() {
      const results = searchResults();
      return `
        <div class="container">
          <h2 style="font-size:28px; margin-bottom:12px;">Search Catalogue</h2>
          <input type="search" class="form-input" placeholder="Search by kurti name, Mul Chanderi, Bamboo Cotton, wine, purple..." value="${escapeHtml(state.searchQuery)}" oninput="state.searchQuery=this.value; updateSearchResults();" style="margin-bottom:20px; background:#fff;" />
          <div id="searchCount" style="font-size:12.5px; color:var(--muted); margin-bottom:14px;">Showing ${results.length} product(s)</div>
          <div id="searchGrid" class="product-grid">${results.map(renderProductCard).join("")}</div>
        </div>
      `;
    }
