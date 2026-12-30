/* ===== SHARED: wishlist toggle, add to cart, cart drawer ===== */
    function toggleWishlist(productId) {
      const idx = state.wishlist.indexOf(productId);
      if (idx === -1) { state.wishlist.push(productId); showToast("Saved to Wishlist"); }
      else { state.wishlist.splice(idx, 1); showToast("Removed from Wishlist"); }
      saveState();
      render();
    }

    /* Size pramane stock: product.sizeStock hoy to ej size no stock jovo, nahi to total */
    function sizeStockLimit(p, size) {
      if (!p || !p.sizeStock || typeof p.sizeStock !== "object") return null;
      const key = String(size || "").trim().split(" ")[0].toUpperCase();
      if (!(key in p.sizeStock)) return null;
      return Math.max(0, Number(p.sizeStock[key]) || 0);
    }

    function addToCart(productId, size, color) {
      const p = PRODUCTS.find(x => x.id === productId);
      if (!p) return;
      if (Number(p.stock ?? 10) <= 0) { showToast("Out of Stock"); return; }
      const chosenSize = size || p.sizes[1] || p.sizes[0];
      const chosenColor = color || p.colors[0];
      const key = `${productId}__${chosenSize}__${chosenColor}`;
      const existing = state.cart.find(item => item.key === key);
      const sizeLimit = sizeStockLimit(p, chosenSize);
      if (sizeLimit !== null) {
        if (sizeLimit <= 0) { showToast("Aa size no stock puro thai gayo chhe"); return; }
        const inCartSize = state.cart.filter(i => i.productId === productId && i.size === chosenSize).reduce((s,i) => s + i.qty, 0);
        if (inCartSize >= sizeLimit) { showToast("Aa size ma fakt " + sizeLimit + " pcs chhe"); return; }
      }
      const inCart = state.cart.filter(i => i.productId === productId).reduce((s,i) => s + i.qty, 0);
      if (inCart >= Number(p.stock ?? 10)) { showToast("Stock ma fakt " + Number(p.stock ?? 10) + " pcs chhe"); return; }
      if (existing) existing.qty += 1;
      else state.cart.push({ key, productId, name: p.name, image: p.image, price: p.price, size: chosenSize, color: chosenColor, qty: 1 });
      saveState();
      showToast("Added to Shopping Bag");
      openCartDrawer();
    }

    function updateCartQty(key, delta) {
      const idx = state.cart.findIndex(x => x.key === key);
      if (idx === -1) return;
      if (delta > 0) {
        const prod = PRODUCTS.find(p => p.id === state.cart[idx].productId);
        const sizeLimit = prod ? sizeStockLimit(prod, state.cart[idx].size) : null;
        if (sizeLimit !== null) {
          const inCartSize = state.cart.filter(i => i.productId === state.cart[idx].productId && i.size === state.cart[idx].size).reduce((s,i) => s + i.qty, 0);
          if (inCartSize >= sizeLimit) { showToast(sizeLimit <= 0 ? "Aa size no stock puro thai gayo chhe" : "Aa size ma fakt " + sizeLimit + " pcs chhe"); return; }
        }
        const inCart = state.cart.filter(i => i.productId === state.cart[idx].productId).reduce((s,i) => s + i.qty, 0);
        if (prod && inCart >= Number(prod.stock ?? 10)) { showToast("Stock ma fakt " + Number(prod.stock ?? 10) + " pcs chhe"); return; }
      }
      state.cart[idx].qty += delta;
      if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      saveState();
      renderCartDrawer();
      if (state.route === "checkout") render();
    }

    function getCartTotals() {
      const totalItems = state.cart.reduce((s, i) => s + i.qty, 0);
      const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = totalItems === 0 ? 0 : (totalItems >= STORE_CONFIG.freeShippingMinItems ? 0 : STORE_CONFIG.singleItemShipping);
      return { totalItems, subtotal, shipping, total: subtotal + shipping };
    }

    let _chScrollY = 0;
    function openCartDrawer() {
      renderCartDrawer();
      const ov = document.getElementById("cartOverlay");
      if (!ov.classList.contains("open")) {
        _chScrollY = window.scrollY;
        document.body.style.top = -_chScrollY + "px";
        document.documentElement.classList.add("ch-lock");
        document.body.classList.add("ch-lock");
      }
      ov.classList.add("open");
      fitCartLogo();
    }

    function closeCartDrawer() {
      const ov = document.getElementById("cartOverlay");
      if (!ov.classList.contains("open")) return;
      ov.classList.remove("open");
      document.documentElement.classList.remove("ch-lock");
      document.body.classList.remove("ch-lock");
      document.body.style.top = "";
      window.scrollTo(0, _chScrollY);
    }

    
    function removeCartItem(key) {
      state.cart = state.cart.filter(x => x.key !== key);
      saveState(); renderCartDrawer();
      if (state.route === "checkout") render();
    }

    const CH_ART = {"corner": "images/cart-corner.webp", "flower": "images/cart-flower.webp", "gift": "images/cart-gift.webp", "scene": "images/cart-scene.webp", "boy": "images/cart-boy.webp", "girl": "images/cart-girl.webp"};
    const CH_ICON = {
      trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
      bag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/></svg>',
      bolt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
      arrow: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
      x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    };
    const CH_SPARKS = [[22,12,0],[44,38,.3],[50,30,.45],[58,14,.15],[80,17,.6]];

    function fitCartLogo() {
      const el = document.getElementById("chLogo");
      if (!el) return;
      const max = el.parentNode.clientWidth - 128;
      let fs = 60; el.style.fontSize = fs + "px";
      while (el.offsetWidth > max && fs > 14) { fs--; el.style.fontSize = fs + "px"; }
    }

    function brandParts() {
      const n = (STORE_CONFIG.brandName || "Store").trim();
      const m = n.match(/^(.+?)\s+(.+)$/) || n.match(/^(.{3,}?)(creations?.*)$/i);
      return m ? [m[1], m[2]] : [n, ""];
    }

    function buildCartShell() {
      const [bigName, subName] = brandParts();
      const dn = c => `<div class="dn ${c}"><img class="lo" src="${CH_ART[c]}" alt=""><img class="up" src="${CH_ART[c]}" alt=""></div>`;
      return `<img class="ch-corner" src="${CH_ART.corner}" alt="">
        <button class="ch-close" onclick="closeCartDrawer()" aria-label="Close cart">${CH_ICON.x}</button>
        <div class="ch-head">
          <img class="ch-flower" src="${CH_ART.flower}" alt="">
          <div class="ch-logo" id="chLogo">${bigName}</div>
          ${subName ? `<div class="ch-sub"><i></i><span>${subName}</span><i></i></div>` : ""}
          <div class="ch-title">YOUR SHOPPING CART</div>
          <div class="ch-div"><i></i><b></b><i></i></div>
        </div>
        <div class="ch-list" id="chList"></div>
        <div class="ch-foot" id="chFoot"></div>
        <div class="ch-scene" aria-hidden="true">
          <img class="sc-bg" src="${CH_ART.scene}" alt="">
          ${dn("boy")}${dn("girl")}
          ${CH_SPARKS.map(([x,y,d]) => `<i class="sp" style="left:${x}%;top:${y}%;animation-delay:${d}s"></i>`).join("")}
        </div>`;
    }

    function renderCartDrawer() {
      const sheet = document.getElementById("cartSheet");
      if (!sheet.querySelector("#chList")) sheet.innerHTML = buildCartShell();
      const { totalItems, subtotal } = getCartTotals();
      const min = STORE_CONFIG.freeShippingMinItems;
      const needed = Math.max(0, min - totalItems);
      const pct = Math.min(100, (totalItems / min) * 100);
      const inr = n => "₹" + Number(n).toLocaleString("en-IN");
      const list = document.getElementById("chList"), foot = document.getElementById("chFoot");

      list.innerHTML = state.cart.length === 0 ? `
        <div class="ch-empty"><p>Your shopping bag is currently empty.</p><button class="ch-btn ch-view" onclick="closeCartDrawer(); navigate('kurtis')">Explore Kurtis</button></div>`
      : state.cart.map(item => `
        <div class="ch-item">
          <img src="${resolveRealImageSrc(item.image)}" onerror="handleImgError(this, '${item.image}')" alt="${escapeHtml(item.name)}" />
          <div class="ch-info">
            <div class="ch-name">${escapeHtml(item.name)}</div>
            <div class="ch-size">Size: ${item.size}</div>
            <div class="ch-price">${inr(item.price * item.qty)}</div>
            <div class="ch-qty"><button onclick="updateCartQty('${item.key}', -1)" aria-label="Decrease">−</button><span>${item.qty}</span><button onclick="updateCartQty('${item.key}', 1)" aria-label="Increase">+</button></div>
          </div>
          <button class="ch-del" onclick="removeCartItem('${item.key}')" aria-label="Remove">${CH_ICON.trash}</button>
        </div>`).join("");

      foot.hidden = state.cart.length === 0;
      foot.innerHTML = `
        <div class="ch-sum"><span>Subtotal</span><strong>${inr(subtotal)}</strong></div>
        <div class="ch-offer">
          <img class="ch-gift" src="${CH_ART.gift}" alt="">
          <div><div class="ch-o1">${needed === 0 ? "Free Shipping unlocked! 🎉" : `Free Shipping on ${min}+ kurtis`}</div>
          <div class="ch-o2">${needed === 0 ? "Delivery on this order is FREE" : `You're just ${needed} kurti away!`}</div>
          <div class="ch-track"><div style="width:${pct}%"></div></div></div>
        </div>
        <div class="ch-coupon">
          <input id="cartCoupon" placeholder="Coupon code (hoy to)" style="text-transform:uppercase;" />
          <button onclick="applyCartCoupon()">Apply</button>
        </div>
        <button class="ch-btn ch-view" onclick="closeCartDrawer(); navigate('checkout')">${CH_ICON.bag}<span>View Cart</span></button>
        <button class="ch-btn ch-go" onclick="closeCartDrawer(); navigate('checkout')">${CH_ICON.bolt}<span>Checkout</span>${CH_ICON.arrow}</button>`;
    }

    function applyCartCoupon() {
      const code = (document.getElementById("cartCoupon")?.value || "").trim().toUpperCase();
      const found = (STORE_CONFIG.discountCodes || []).find(c => String(c.code).toUpperCase() === code);
      if (!code || !found) { showToast("Aa coupon code khoto chhe"); return; }
      if (typeof checkoutDiscount !== "undefined") checkoutDiscount = { code: String(found.code).toUpperCase(), percent: Math.min(90, Math.max(1, Number(found.percent) || 0)) };
      showToast("Coupon laagu thai gayo: " + found.percent + "% OFF — checkout ma discount dekhase 🎉");
    }
