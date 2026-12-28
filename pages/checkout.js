/* ===== EXTRA PAGE - checkout & place order ===== */
    function renderCheckoutPage() {
      const { totalItems, subtotal, shipping, total } = getCartTotals();
      if (state.cart.length === 0) return `<div class="container"><div class="panel-card" style="text-align:center; padding:40px 16px;"><h2>Your Bag is Empty</h2><p style="color:var(--muted); margin:8px 0 16px;">Add at least 1 kurti set to proceed to Prepaid UPI checkout.</p><button class="cta-primary" onclick="navigate('kurtis')">Shop Kurtis</button></div></div>`;
      const u = state.user || {};
      return `
        <div class="container">
          <h2 style="font-size:30px; margin-bottom:16px;">Prepaid UPI Checkout</h2>
          <div class="grid-2">
            <div class="panel-card">
              <h3 style="font-size:22px; margin-bottom:12px;">1. Delivery Address</h3>
              <form id="checkoutForm" onsubmit="submitOrder(event)">
                <div class="form-group"><label>Full Name *</label><input required class="form-input" id="coName" value="${escapeHtml(u.name || '')}" placeholder="Enter your full name" /></div>
                <div class="grid-2">
                  <div class="form-group"><label>WhatsApp / Mobile Number *</label><input required type="tel" class="form-input" id="coPhone" value="${escapeHtml(u.phone || '')}" placeholder="10-digit mobile number" /></div>
                  <div class="form-group"><label>Email (Optional)</label><input type="email" class="form-input" id="coEmail" value="${escapeHtml(u.email || '')}" placeholder="you@example.com" /></div>
                </div>
                <div class="form-group"><label>Complete House / Street / Landmark Address *</label><textarea required rows="2" class="form-textarea" id="coAddress" placeholder="House no, Society, Area, Landmark">${escapeHtml(u.address || '')}</textarea></div>
                <div class="grid-2">
                  <div class="form-group"><label>City &amp; State *</label><input required class="form-input" id="coCity" value="${escapeHtml(u.city || '')}" placeholder="e.g. Ahmedabad, Gujarat" /></div>
                  <div class="form-group"><label>Pincode *</label><input required class="form-input" id="coPin" value="${escapeHtml(u.pin || '')}" placeholder="6-digit Pincode" /></div>
                </div>
                <div style="background:#FDF8F0; border:1px solid #E6D5B8; border-radius:12px; padding:14px; margin:14px 0;">
                  <div style="font-size:12px; font-weight:700; text-transform:uppercase; color:var(--accent); letter-spacing:0.06em;">2. Prepaid UPI Payment</div>
                  <p style="font-size:12.5px; color:var(--muted); margin:4px 0 10px;">Pay <strong>₹${total}</strong> via GPay / PhonePe / Paytm to our UPI ID below, then tap <strong>Place Order on WhatsApp</strong> and attach your payment screenshot.</p>
                  <div style="display:flex; justify-content:space-between; align-items:center; background:#fff; border:1px solid var(--border); padding:9px 12px; border-radius:8px; margin-bottom:10px;">
                    <strong style="font-size:13.5px;">${STORE_CONFIG.upiId}</strong>
                    <button type="button" class="quick-add" onclick="navigator.clipboard?.writeText('${STORE_CONFIG.upiId}'); showToast('UPI ID Copied!')">Copy UPI</button>
                  </div>
                  <div class="form-group" style="margin-bottom:0;"><label>UPI Transaction / UTR Reference (Optional)</label><input class="form-input" id="coUtr" placeholder="12-digit UTR number if already paid" /></div>
                </div>
                <button type="submit" class="cta-accent">Place Order on WhatsApp — ₹${total}</button>
              </form>
            </div>
            <div>
              <div class="panel-card">
                <h3 style="font-size:22px; margin-bottom:12px;">Order Summary (${totalItems} Item${totalItems>1?'s':''})</h3>
                ${state.cart.map(item => `<div style="display:flex; justify-content:space-between; font-size:13px; padding:8px 0; border-bottom:1px solid var(--border);"><div><strong>${item.name}</strong><div style="color:var(--muted); font-size:11.5px;">${item.size} • ${item.color} × ${item.qty}</div></div><strong>₹${item.price * item.qty}</strong></div>`).join("")}
                <div style="display:flex; justify-content:space-between; font-size:13.5px; margin-top:12px;"><span style="color:var(--muted);">Subtotal</span><span>₹${subtotal}</span></div>
                <div style="display:flex; justify-content:space-between; font-size:13.5px; margin-top:6px;"><span style="color:var(--muted);">Delivery (${totalItems >= 2 ? 'Buy 2 Offer' : '1 Item'})</span><span style="color:${shipping===0?'var(--success)':'inherit'}; font-weight:600;">${shipping === 0 ? 'FREE (₹0)' : '₹' + shipping}</span></div>
                <div style="display:flex; justify-content:space-between; font-size:17px; font-weight:700; border-top:1px solid var(--border); padding-top:10px; margin-top:10px;"><span>Grand Total</span><span style="color:var(--accent);">₹${total}</span></div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function submitOrder(e) {
      e.preventDefault();
      const name = document.getElementById("coName").value.trim();
      const phone = document.getElementById("coPhone").value.trim();
      const email = document.getElementById("coEmail").value.trim();
      const address = document.getElementById("coAddress").value.trim();
      const city = document.getElementById("coCity").value.trim();
      const pin = document.getElementById("coPin").value.trim();
      const utr = document.getElementById("coUtr").value.trim();
      const phoneDigits = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      if (!/^[6-9]\d{9}$/.test(phoneDigits)) { showToast("Sacho 10 ank no mobile number nakho"); document.getElementById("coPhone").focus(); return; }
      if (!/^\d{6}$/.test(pin)) { showToast("Sacho 6 ank no pincode nakho"); document.getElementById("coPin").focus(); return; }
      if (utr && !/^\d{12}$/.test(utr)) { showToast("UTR 12 ank no hovo joie, athva khali rakho"); document.getElementById("coUtr").focus(); return; }
      if (!whatsappReady()) { showToast("WhatsApp number haji set nathi — order mokli shakase nahi."); return; }
      const { subtotal, shipping, total } = getCartTotals();
      const orderId = "MCC-" + Date.now().toString(36).toUpperCase() + Math.floor(10 + Math.random() * 90);
      const dateStr = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      const itemLines = state.cart.map((it, i) => `${i + 1}. ${it.name} (${it.size}, ${it.color}) x${it.qty} = ₹${it.price * it.qty}`).join("\n");
      const msg = `*NEW ORDER — ${STORE_CONFIG.brandName.toUpperCase()}*\nOrder ID: *${orderId}*\nDate: ${dateStr}\n\n*Items:*\n${itemLines}\n\nDelivery: ${shipping === 0 ? 'FREE (Buy 2 Offer)' : '₹' + shipping}\n*Total Paid (Prepaid UPI): ₹${total}*\n${utr ? 'UPI Ref/UTR: ' + utr + '\n' : ''}\n*Customer Details:*\nName: ${name}\nPhone: ${phone}\nAddress: ${address}, ${city} - ${pin}`;
      const waWindow = openWhatsApp(msg);
      if (!waWindow) { showToast("WhatsApp khulyu nahi — popup allow kari farithi try karo. Cart emaj chhe."); return; }
      state.user = { name, phone, email, address, city, pin };
      const orderObj = { orderId, date: dateStr, status: "WhatsApp Order — Payment Verification Pending", items: [...state.cart], subtotal, shipping, total, customer: state.user, utr };
      state.orders.unshift(orderObj);
      state.cart = [];
      saveState();
      showToast(`Order ${orderId} — WhatsApp ma Send dabavvanu bhulta nahi!`);
      navigate("tracking");
    }
