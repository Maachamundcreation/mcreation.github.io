/* ===== PAGE 4 - LADIES TOPS CATEGORY (products hoy to list, nahi to Coming Soon) ===== */
    function renderTopsPage() {
      const waText = encodeURIComponent(`Hi ${STORE_CONFIG.brandName}! Please notify me when your Ladies Tops collection launches.`);
      return `
        <div class="container">
          <div class="panel-card" style="text-align:center; padding:42px 20px;">
            <div class="rack-eyebrow">Upcoming Drop</div>
            <h2 style="font-size:32px; margin:6px 0 10px;">Ladies Tops Collection — Dropping Soon</h2>
            <p style="color:var(--muted); max-width:480px; margin:0 auto 20px; font-size:14px;">We are curating fresh dailywear &amp; officewear cotton and rayon ladies tops. Tap below to get early-access photos on WhatsApp before public release.</p>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px;">
              <button type="button" onclick="openWhatsApp('Hi ' + STORE_CONFIG.brandName + '! Please notify me when your Ladies Tops collection launches.')" class="cta-primary">Notify Me on WhatsApp</button>
              <button class="cta-outline" onclick="navigate('kurtis')">Shop Kurtis Meanwhile</button>
            </div>
          </div>
        </div>
      `;
    }

function renderTopsCategoryPage() {
  return PRODUCTS.some(p => p.category === "tops") ? renderCollectionPage("tops") : renderTopsPage();
}
