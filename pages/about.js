/* ===== PAGE 8 - ABOUT US ===== */
    function renderAboutPage() {
      return `
        <div class="container">
          <div class="panel-card" style="max-width:760px;">
            <div class="rack-eyebrow">Our Story</div>
            <h1 style="font-size:34px; margin:4px 0 12px;">About ${STORE_CONFIG.brandName}</h1>
            <p style="font-size:14.5px; color:var(--muted); margin-bottom:12px;">${STORE_CONFIG.aboutText ? escapeHtml(STORE_CONFIG.aboutText) : `<strong>${STORE_CONFIG.brandName}</strong> is dedicated to bringing comfortable, graceful, and thoughtfully detailed Indian ethnic wear directly to your wardrobe. From breathable <strong>Mul Chanderi</strong> festive sets to everyday <strong>Bamboo Cotton</strong> and pure cotton kurtis, every piece is handpicked for fabric softness, clean embroidery, and flattering fits across sizes S to XXL.`}</p>
            <p style="font-size:14.5px; color:var(--muted);">By keeping our boutique direct-to-customer without middlemen, we offer honest prices, transparent Prepaid UPI ordering, and personal WhatsApp support for sizing and styling help.</p>
          </div>
        </div>
      `;
    }
