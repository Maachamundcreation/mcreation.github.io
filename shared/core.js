/* ===== SHARED CORE: state, toast, badges, navigation, menu, size-chart popup ===== */
    let state = {
      route: "home",
      selectedProductId: PRODUCTS[0].id,
      activeRackIndex: 0,
      bigModalIndex: 0,
      bigModalZoomed: false,
      bigModalSize: "",
      sortBy: "featured",
      sizeFilter: "ALL", priceFilter: "ALL", colorFilter: "ALL", fabricFilter: "ALL", occasionFilter: "ALL", payMethod: "upi",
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

    function siteBase() { return location.pathname.includes("/mcreation.github.io/") ? "/mcreation.github.io" : ""; }
    function navigate(route, param) {
      const target = siteBase() + "/" + route + (route === "product" && param ? "/" + encodeURIComponent(param) : "");
      if (location.pathname !== target) history.pushState({}, "", target);
      applyRoute(route, param);
    }

    function applyRoute(route, param) {
      const routes = ["home","collections","kurtis","tops","new-arrivals","coord","festive","sale","product","search","wishlist","checkout","account","tracking","about","contact","shipping","returns","privacy"];
      state.route = routes.includes(route) ? route : "home";
      if (state.route === "product" && param) {
        state.selectedProductId = param;
        const p = PRODUCTS.find(x => x.id === param) || PRODUCTS[0];
        if (p) { state.selectedSize = p.sizes[1] || p.sizes[0]; state.selectedColor = p.colors[0]; }
      }
      closeBigModal();
      closeCartDrawer();
      toggleMenu(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    }

    function routeFromHash() {
      // juni # vali link aave to # kadhi nakho
      if (location.hash.startsWith("#/")) {
        history.replaceState({}, "", siteBase() + location.hash.slice(1));
      }
      let path = location.pathname;
      if (siteBase() && path.startsWith(siteBase())) path = path.slice(siteBase().length);
      const parts = path.split("/").filter(Boolean);
      applyRoute(parts[0] || "home", parts[1] ? decodeURIComponent(parts[1]) : undefined);
    }

    function toggleMenu(open) {
      document.getElementById("menuDrawer").classList.toggle("open", open);
      document.getElementById("menuOverlay").classList.toggle("open", open);
    }

    function openSizeModal() { document.getElementById("sizeOverlay").classList.add("open"); }

    function closeSizeModal() { document.getElementById("sizeOverlay").classList.remove("open"); }

    function headerSearch(el) { state.searchQuery = el.value; toggleMenu(false); navigate("search"); }
    function shopPreset(kind, val) {
      state.sizeFilter = "ALL"; state.priceFilter = "ALL"; state.colorFilter = "ALL"; state.fabricFilter = "ALL"; state.occasionFilter = "ALL";
      if (kind === "price") state.priceFilter = val;
      if (kind === "fabric") state.fabricFilter = val;
      if (kind === "occasion") state.occasionFilter = val;
      navigate("collections");
    }
