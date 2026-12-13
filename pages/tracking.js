/* ===== PAGE 7 - ORDER HISTORY & TRACKING ===== */
    function renderTrackingPage() {
      return `
        <div class="container">
          <h2 style="font-size:30px; margin-bottom:14px;">Order History &amp; Tracking</h2>
          <div class="panel-card" style="max-width:560px;">
            <h3 style="font-size:21px; margin-bottom:8px;">Track Your Parcel</h3>
            <p style="font-size:13px; color:var(--muted); margin-bottom:12px;">Enter your Order ID (e.g. MCC-1024) to request live courier tracking link via WhatsApp.</p>
            <div style="display:flex; gap:8px;">
              <input class="form-input" id="trackInput" placeholder="Enter Order ID (MCC-XXXX)" />
              <button class="cta-primary" onclick="trackOnWhatsapp()">Track</button>
            </div>
          </div>
          <h3 style="font-size:24px; margin:22px 0 12px;">Your Recent Orders (${state.orders.length})</h3>
          ${state.orders.length === 0 ? `<div class="panel-card"><p style="color:var(--muted); font-size:13.5px;">No orders placed from this browser yet.</p></div>` : state.orders.map(o => `<div class="panel-card"><div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; border-bottom:1px solid var(--border); padding-bottom:10px; margin-bottom:10px;"><div><strong style="font-size:15px;">Order #${o.orderId}</strong><span style="font-size:12px; color:var(--muted); margin-left:8px;">${o.date}</span></div><span style="font-size:11.5px; font-weight:600; background:#FDF3E7; color:#9A5B13; padding:4px 10px; border-radius:99px;">${o.status}</span></div>${o.items.map(it => `<div style="font-size:13px; margin-bottom:4px;">• ${it.name} (${it.size}) × ${it.qty} — ₹${it.price * it.qty}</div>`).join("")}<div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);"><strong>Total Paid: ₹${o.total}</strong><button class="quick-add" onclick="document.getElementById('trackInput').value='${o.orderId}'; trackOnWhatsapp();">Ask Status on WhatsApp</button></div></div>`).join("")}
        </div>
      `;
    }

    function trackOnWhatsapp() {
      const id = (document.getElementById("trackInput")?.value || "").trim() || "my recent order";
      window.open(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('Hi ' + STORE_CONFIG.brandName + '! Please share the live tracking status for Order ID: ' + id)}`, "_blank");
    }
