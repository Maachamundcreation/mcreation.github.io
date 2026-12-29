/* ===== SHARED CORE: state, toast, badges, navigation, menu, size-chart popup ===== */
    let state = {
      route: "home",
      selectedProductId: PRODUCTS[0].id,
      activeRackIndex: 0,
      bigModalIndex: 0,
      bigModalZoomed: false,
      bigModalSize: "",
      sortBy: "featured",
      sizeFilter: "ALL",
      searchQuery: "",
      wishlist: JSON.parse(localStorage.getItem("mcc_wishlist") || "[]"),
      cart: JSON.parse(localStorage.getItem("mcc_cart") || "[]"),
      user: JSON.parse(localStorage.getItem("mcc_user") || "null"),
      orders: JSON.parse(localStorage.getItem("mcc_orders") || "[]"),
      selectedSize: "",
      selectedColor: ""
    };

    function saveState() {
      localStorage.setItem("mcc_wishlist", JSON.stringify(state.wishlist));
      localStorage.setItem("mcc_cart", JSON.stringify(state.cart));
      localStorage.setItem("mcc_user", JSON.stringify(state.user));
      localStorage.setItem("mcc_orders", JSON.stringify(state.orders));
      updateBadges();
    }

    function updateBadges() {
      const wishEl = document.getElementById("wishBadge");
      const cartEl = document.getElementById("cartBadge");
      if (wishEl) wishEl.textContent = state.wishlist.length;
      if (cartEl) {
        const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
        cartEl.textContent = count;
      }
    }

    function showToast(msg) {
      const t = document.getElementById("toast");
      t.textContent = msg;
      t.classList.add("show");
      setTimeout(() => t.classList.remove("show"), 2400);
    }

    function navigate(route, param) {
      const target = "#/" + route + (route === "product" && param ? "/" + encodeURIComponent(param) : "");
      if (location.hash === target) { applyRoute(route, param); }
      else location.hash = target; // hashchange handler render karshe, back button pan chalshe
    }

    function applyRoute(route, param) {
      const routes = ["home","collections","kurtis","tops","product","search","wishlist","checkout","account","tracking","about","contact","shipping","returns","privacy"];
      state.route = routes.includes(route) ? route : "home";
      if (state.route === "product" && param) {
        state.selectedProductId = param;
        const p = PRODUCTS.find(x => x.id === param) || PRODUCTS[0];
        if (p) { state.selectedSize = p.sizes[1] || p.sizes[0]; state.selectedColor = p.colors[0]; }
      }
      document.getElementById("cartOverlay")?.classList.remove("open");
      toggleMenu(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    }

    function routeFromHash() {
      const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
      applyRoute(parts[0] || "home", parts[1] ? decodeURIComponent(parts[1]) : undefined);
    }

    function toggleMenu(open) {
      document.getElementById("menuDrawer").classList.toggle("open", open);
      document.getElementById("menuOverlay").classList.toggle("open", open);
    }

    function openSizeModal() { document.getElementById("sizeOverlay").classList.add("open"); }

    function closeSizeModal() { document.getElementById("sizeOverlay").classList.remove("open"); }
