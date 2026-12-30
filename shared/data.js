/* Safety: page-load slow hoy ane koi tap/click app.js load thata pehla thay to "render is not defined" na aave. app.js load thay pachhi asli render() aa stub ne replace kari dese. */
if (typeof window.render !== "function") window.render = function () {};
/* ===== SHARED DATA: store settings, default products, photo fallback, live store-data.json loader ===== */
    let LIVE_CLOUD_URL = localStorage.getItem("mcc_live_cloud_url") || "";

    let STORE_CONFIG = {
      brandName: "M CREATION",
      topBanner: "Buy Any 2 Kurtis & Get FREE Delivery • Prepaid UPI Only",
      rackEyebrow: "Curated Ethnic Wardrobe",
      rackHeading: "Ladies Kurtis & Tops Rack",
      marqueeText: "LADIES KURTIS & TOPS • BUY ANY 2 & GET FREE DELIVERY • PREPAID UPI ONLY • M CREATION",
      whatsappNumber: "918128171610",
      upiId: "maachamundcreation@upi",
      supportEmail: "maachamundcreation@gmail.com",
      singleItemShipping: 60,
      freeShippingMinItems: 2,
      deliveryDays: "4–7 Business Days",
      discountCodes: [],
      liveCloudUrl: ""
    };

    function escapeHtml(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
    function whatsappReady() {
      const n = String(STORE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
      return n.length >= 11 && n.length <= 15 && n !== "919999999999" && !/^(\d)\1{9}$/.test(n.slice(-10));
    }
    function openWhatsApp(text) {
      if (!whatsappReady()) { showToast("WhatsApp number haji set nathi — order mokli shakase nahi."); return null; }
      return window.open("https://wa.me/" + String(STORE_CONFIG.whatsappNumber).replace(/\D/g, "") + "?text=" + encodeURIComponent(text), "_blank");
    }

    let REELS = [];   /* admin panel ma "Reels" tab thi aave che (store-data.json) */

    let PRODUCTS = [
      {
        id: "charvi-wine-set",
        name: "Charvi 3-Piece Mul Chanderi Kurti Set",
        shortName: "Charvi Wine Set",
        category: "kurtis",
        price: 899,
        mrp: 1399,
        stock: 15,
        image: "images/charvi-wine-set-v3.webp",
        fabric: "Premium Mul Chanderi",
        setIncludes: "Embroidered Kurti + Palazzo Pant + Sheer Buti Dupatta",
        sizes: ["S (36)", "M (38)", "L (40)", "XL (42)", "XXL (44)"],
        colors: ["Wine (Shown)", "Red", "Yellow", "Maroon", "Blue", "Olive"],
        description: "Rich wine Mul Chanderi straight kurti adorned with a U-shaped zari & thread neckline placket, embroidered cuffs, and vertical floral vine work along the hem. Paired with matching wide-leg palazzo pants and a gold-buti sheer dupatta."
      },
      {
        id: "panihari-teal-set",
        name: "Panihari 2-Piece Cotton Kurti & Palazzo Set",
        shortName: "Panihari Teal Set",
        category: "kurtis",
        price: 749,
        mrp: 1199,
        stock: 12,
        image: "images/panihari-teal-set-v3.webp",
        fabric: "Pure Breathable Cotton",
        setIncludes: "Embroidered Straight Kurti + Matching Wide Palazzo",
        sizes: ["S (36)", "M (38)", "L (40)", "XL (42)", "XXL (44)"],
        colors: ["Deep Teal Blue"],
        description: "Comfortable all-day deep teal cotton kurti featuring an intricate Rajasthani Panihari chest motif and delicate coral-pink scattered micro-butis. Paired with matching straight wide-leg palazzo pants."
      },
      {
        id: "purvi-purple-set",
        name: "Purvi Purple 3-Piece Bamboo Cotton Set",
        shortName: "Purvi Purple Set",
        category: "kurtis",
        price: 949,
        mrp: 1499,
        stock: 10,
        image: "images/purvi-purple-set-v3.webp",
        fabric: "Soft Bamboo Cotton (With Pocket)",
        setIncludes: "Yoke Embroidered Kurti (With Pocket) + Straight Pant + Printed Dupatta",
        sizes: ["M (38)", "L (40)", "XL (42)", "XXL (44)"],
        colors: ["Plum Purple"],
        description: "Elegant plum purple Bamboo Cotton 3-piece suit featuring a framed ivory-and-gold floral yoke embroidery, functional side pocket, matching narrow straight pants, and an ethnic block-printed dupatta."
      },
      {
        id: "purvi-rust-set",
        name: "Purvi Rust 3-Piece Bamboo Cotton Set",
        shortName: "Purvi Rust Set",
        category: "kurtis",
        price: 949,
        mrp: 1499,
        stock: 10,
        image: "images/purvi-rust-set.webp",
        fabric: "Soft Bamboo Cotton",
        setIncludes: "Lotus Yoke Kurti + Straight Pant + Ikat Printed Dupatta",
        sizes: ["M (38)", "L (40)", "XL (42)", "XXL (44)"],
        colors: ["Warm Rust Terracotta"],
        description: "Warm terracotta rust Bamboo Cotton 3-piece kurti set detailed with an ornate ivory-gold lotus motif on the scoop-neck yoke, tailored straight pants, and a bold geometric ikat-inspired printed dupatta."
      }
    ];

    function makeFallbackSvg(colorHex, accentHex, labelText) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="540" viewBox="0 0 400 540">
        <path d="M200 18 C185 18 178 30 185 40 C190 47 200 47 200 58 L200 72" fill="none" stroke="#8C939C" stroke-width="5" stroke-linecap="round"/>
        <path d="M200 72 L95 112 Q88 115 92 120 L200 84 L308 120 Q312 115 305 112 Z" fill="#A67649"/>
        <path d="M150 105 L250 105 L278 185 L252 192 L242 145 L242 365 L158 365 L158 145 L148 192 L122 185 Z" fill="${colorHex}"/>
        <rect x="176" y="114" width="48" height="72" rx="6" fill="none" stroke="${accentHex}" stroke-width="2.5"/>
        <circle cx="200" cy="148" r="11" fill="${accentHex}" opacity="0.85"/>
        <path d="M164 365 L196 365 L192 505 L162 505 Z" fill="${colorHex}" opacity="0.92"/>
        <path d="M204 365 L236 365 L238 505 L208 505 Z" fill="${colorHex}" opacity="0.92"/>
        <path d="M238 112 L272 120 L286 430 L244 430 Z" fill="${colorHex}" opacity="0.72"/>
        <line x1="244" y1="418" x2="285" y2="418" stroke="${accentHex}" stroke-width="4"/>
        <text x="200" y="530" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#6B6560">${labelText}</text>
      </svg>`;
      return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    }

    function getProductFallback(imgName) {
      const n = (imgName || "").toLowerCase();
      if (n.includes("rust")) return makeFallbackSvg("#B85038", "#F3D5A5", "Purvi Rust Set");
      if (n.includes("purple")) return makeFallbackSvg("#5E3A6E", "#E8C988", "Purvi Purple Set");
      if (n.includes("navy") || n.includes("teal")) return makeFallbackSvg("#165B6B", "#E6B85C", "Panihari Set");
      return makeFallbackSvg("#6E1E32", "#E5C17B", "Charvi Wine Set");
    }

    function resolveRealImageSrc(imgPath) {
      if (!imgPath) return getProductFallback("silk_wine.jpg");
      const trimmed = String(imgPath).trim();
      if (trimmed.startsWith("data:") || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        return trimmed;
      }
      return "./" + trimmed.replace(/^\.?\//, "");
    }

    function handleImgError(imgEl, rawSrc) {
      if (imgEl.dataset.fbApplied === "1") return;
      imgEl.dataset.fbApplied = "1";
      imgEl.src = getProductFallback(rawSrc);
    }

    function applyStoreBranding() {
      const strip = document.getElementById("topStrip");
      if (strip && STORE_CONFIG.topBanner) strip.textContent = STORE_CONFIG.topBanner;
      const hBrand = document.getElementById("headerBrand");
      if (hBrand && STORE_CONFIG.brandName) hBrand.textContent = STORE_CONFIG.brandName.toUpperCase();
      document.title = `${STORE_CONFIG.brandName} | Ladies Kurtis & Tops`;
      const marquee = document.querySelector(".marquee-inner");
      if (marquee && STORE_CONFIG.marqueeText) {
        const m = STORE_CONFIG.marqueeText;
        marquee.innerHTML = `${m} &nbsp;•&nbsp; ${m} &nbsp;•&nbsp; `;
      }
    }

    function applyRemoteStorePayload(data) {
      if (!data) return;
      if (data.config) STORE_CONFIG = { ...STORE_CONFIG, ...data.config };
      if (!Array.isArray(STORE_CONFIG.discountCodes)) STORE_CONFIG.discountCodes = [];
      if (STORE_CONFIG.liveCloudUrl) {
        LIVE_CLOUD_URL = STORE_CONFIG.liveCloudUrl;
        localStorage.setItem("mcc_live_cloud_url", LIVE_CLOUD_URL);
      }
      if (Array.isArray(data.reels)) REELS = data.reels;
      if (Array.isArray(data.products)) {
        /* Draft product website par hidden rese (admin ma j dekhase). Status na hoy to active. */
        PRODUCTS = data.products.filter(p => !p || p.status !== "draft");
        state.activeRackIndex = 0;
        if (PRODUCTS.length > 0 && !PRODUCTS.some(p => p.id === state.selectedProductId)) state.selectedProductId = PRODUCTS[0].id;
      }
      if (Array.isArray(data.products)) syncCartWithStore();
      applyStoreBranding();
      render();
    }

    /* Juna cart ma navo bhav lagu karo ane kadhi nakheli product hatavo */
    function syncCartWithStore() {
      state.cart = state.cart.filter(item => {
        const p = PRODUCTS.find(x => x.id === item.productId);
        if (!p) return false;
        item.price = p.price; item.name = p.name; item.image = p.image;
        return true;
      });
      state.wishlist = state.wishlist.filter(id => PRODUCTS.some(p => p.id === id));
      saveState();
    }

    async function loadLiveStoreData() {
      try {
        const res = await fetch("store-data.json?t=" + Date.now(), { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data && (Array.isArray(data.products) || data.config)) applyRemoteStorePayload(data);
        }
      } catch (e) {}
    }
