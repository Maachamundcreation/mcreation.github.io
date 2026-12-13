/* ===== PAGE 5 - MY WISHLIST ===== */
    function renderWishlistPage() {
      const items = PRODUCTS.filter(p => state.wishlist.includes(p.id));
      return `
        <div class="container">
          <h2 style="font-size:28px; margin-bottom:16px;">My Wishlist (${items.length})</h2>
          ${items.length === 0 ? `<div class="panel-card" style="text-align:center; padding:36px 16px;"><p style="color:var(--muted); margin-bottom:14px;">No items saved in your wishlist yet.</p><button class="cta-primary" onclick="navigate('collections')">Browse Collections</button></div>` : `<div class="product-grid">${items.map(renderProductCard).join("")}</div>`}
        </div>
      `;
    }
