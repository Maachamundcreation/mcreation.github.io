/* ===== SHARED APP: page router (menu name -> page file) + start-up. Keep this file LAST. ===== */
    function render() {
      const root = document.getElementById("appRoot");
      if (!root) return;
      updateBadges();

      switch (state.route) {
        case "home": root.innerHTML = renderHome(); break;
        case "collections": root.innerHTML = renderAllCollectionsPage(); break;
        case "kurtis": root.innerHTML = renderKurtisPage(); break;
        case "tops": root.innerHTML = renderTopsCategoryPage(); break;
        case "new-arrivals": root.innerHTML = renderCollectionPage("new-arrivals"); break;
        case "coord": root.innerHTML = renderCollectionPage("coord"); break;
        case "festive": root.innerHTML = renderCollectionPage("festive"); break;
        case "sale": root.innerHTML = renderCollectionPage("sale"); break;
        case "product": root.innerHTML = renderProductDetail(); break;
        case "search": root.innerHTML = renderSearchPage(); break;
        case "wishlist": root.innerHTML = renderWishlistPage(); break;
        case "checkout": root.innerHTML = renderCheckoutPage(); break;
        case "account": root.innerHTML = renderAccountPage(); break;
        case "tracking": root.innerHTML = renderTrackingPage(); break;
        case "about": root.innerHTML = renderAboutPage(); break;
        case "contact": root.innerHTML = renderContactPage(); break;
        case "shipping": root.innerHTML = renderLegalPage("shipping"); break;
        case "returns": root.innerHTML = renderLegalPage("returns"); break;
        case "privacy": root.innerHTML = renderLegalPage("privacy"); break;
        default: root.innerHTML = renderHome();
      }
    }

applyStoreBranding();
window.addEventListener("popstate", routeFromHash);
routeFromHash();
loadLiveStoreData();
