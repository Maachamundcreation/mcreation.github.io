/* ===== EXTRA PAGE - checkout & place order ===== */
    let checkoutDiscount = null; /* { code, type, value, percent, label } */
    let checkoutUtrDraft = "";
    function checkoutDiscountAmount(subtotal) {
      if (!checkoutDiscount) return 0;
      if (checkoutDiscount.type === "flat") return Math.min(subtotal, Math.max(0, Number(checkoutDiscount.value) || 0));
      return Math.round(subtotal * Math.min(90, Math.max(0, Number(checkoutDiscount.value ?? checkoutDiscount.percent) || 0)) / 100);
    }
    function applyDiscountCode() {
      const input = document.getElementById("coDiscount");
      const code = (input?.value || "").trim().toUpperCase();
      /* form ma lakhelu bhulay nahi etle pela save kari laiye */
      state.user = {
        name: document.getElementById("coName")?.value || "",
        phone: document.getElementById("coPhone")?.value || "",
        email: document.getElementById("coEmail")?.value || "",
        address: document.getElementById("coAddress")?.value || "",
        city: document.getElementById("coCity")?.value || "",
        pin: document.getElementById("coPin")?.value || ""
      };
      checkoutUtrDraft = document.getElementById("coUtr")?.value || "";
      const found = (STORE_CONFIG.discountCodes || []).find(c => String(c.code).toUpperCase() === code);
      if (!code || !found) { checkoutDiscount = null; showToast("Aa discount code khoto chhe"); render(); return; }
      if (found.active === false || found.status === "paused") { checkoutDiscount = null; showToast("Aa discount code atyare bandh chhe"); render(); return; }
      const expiry = found.expiry || found.expiryDate || "";
      if (expiry && new Date(expiry + "T23:59:59") < new Date()) { checkoutDiscount = null; showToast("Aa discount code ni mudat puri thai gayi chhe"); render(); return; }
      const minAmount = Math.max(0, Number(found.minAmount ?? found.minimumAmount ?? 0) || 0);
      if (minAmount && getCartTotals().subtotal < minAmount) { checkoutDiscount = null; showToast("Aa code mate ochhama ochha ₹" + minAmount + " nu order joie"); render(); return; }
      const dtype = (found.type === "flat" || found.discountType === "flat") ? "flat" : "percent";
      const dvalue = Math.max(0, Number(found.value ?? (dtype === "percent" ? found.percent : found.amount)) || 0);
      if (!dvalue) { checkoutDiscount = null; showToast("Aa discount code khoto chhe"); render(); return; }
      checkoutDiscount = { code: String(found.code).toUpperCase(), type: dtype, value: dvalue, percent: dtype === "percent" ? Math.min(90, dvalue) : 0, label: dtype === "flat" ? ("₹" + dvalue + " OFF") : (Math.min(90, dvalue) + "% OFF") };
      showToast("Discount code laagu thai gayo: " + checkoutDiscount.label + " 🎉");
      render();
    }
    function removeDiscountCode() { checkoutDiscount = null; render(); }
    function renderCheckoutPage() {
      const { totalItems, subtotal, shipping, total: totalBeforeDiscount } = getCartTotals();
      const discountAmt = checkoutDiscountAmount(subtotal);
      const total = Math.max(0, totalBeforeDiscount - discountAmt);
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
                  <div class="form-group" style="margin-bottom:0;"><label>UPI Transaction / UTR Reference (Optional)</label><input class="form-input" id="coUtr" value="${escapeHtml(checkoutUtrDraft)}" placeholder="12-digit UTR number if already paid" /></div>
                </div>
                <div class="form-group">
                  <label>Discount Code (hoy to)</label>
                  ${checkoutDiscount ? `<div style="display:flex; justify-content:space-between; align-items:center; background:#ECFDF3; border:1px solid #ABEFC6; padding:9px 12px; border-radius:8px;"><strong style="font-size:13px;">${escapeHtml(checkoutDiscount.code)} — ${checkoutDiscount.label} (−₹${discountAmt})</strong><button type="button" class="quick-add" onclick="removeDiscountCode()">Remove</button></div>`
                  : `<div style="display:flex; gap:8px;"><input class="form-input" id="coDiscount" placeholder="e.g. FIRST10" style="text-transform:uppercase;" /><button type="button" class="quick-add" style="flex-shrink:0;" onclick="applyDiscountCode()">Apply</button></div>`}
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
                ${checkoutDiscount ? `<div style="display:flex; justify-content:space-between; font-size:13.5px; margin-top:6px; color:var(--success); font-weight:600;"><span>Discount (${escapeHtml(checkoutDiscount.code)} ${checkoutDiscount.label})</span><span>−₹${discountAmt}</span></div>` : ''}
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
      const { subtotal, shipping, total: totalBeforeDiscount } = getCartTotals();
      const discountAmt = checkoutDiscountAmount(subtotal);
      const total = Math.max(0, totalBeforeDiscount - discountAmt);
      const orderId = "MCC-" + Date.now().toString(36).toUpperCase() + Math.floor(10 + Math.random() * 90);
      const dateStr = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      const itemLines = state.cart.map((it, i) => `${i + 1}. ${it.name} (${it.size}, ${it.color}) x${it.qty} = ₹${it.price * it.qty}`).join("\n");
      const msg = `*NEW ORDER — ${STORE_CONFIG.brandName.toUpperCase()}*\nOrder ID: *${orderId}*\nDate: ${dateStr}\n\n*Items:*\n${itemLines}\n\nDelivery: ${shipping === 0 ? 'FREE (Buy 2 Offer)' : '₹' + shipping}\n${checkoutDiscount ? 'Discount (' + checkoutDiscount.code + ' ' + checkoutDiscount.label + '): -₹' + discountAmt + '\n' : ''}*Total Paid (Prepaid UPI): ₹${total}*\n${utr ? 'UPI Ref/UTR: ' + utr + '\n' : ''}\n*Customer Details:*\nName: ${name}\nPhone: ${phone}\nAddress: ${address}, ${city} - ${pin}`;
      const waWindow = openWhatsApp(msg);
      if (!waWindow) { showToast("WhatsApp khulyu nahi — popup allow kari farithi try karo. Cart emaj chhe."); return; }
      state.user = { name, phone, email, address, city, pin };
      const orderObj = { orderId, date: dateStr, status: "WhatsApp Order — Payment Verification Pending", items: [...state.cart], subtotal, shipping, discountCode: checkoutDiscount ? checkoutDiscount.code : "", discountAmt, total, customer: state.user, utr };
      state.orders.unshift(orderObj);
      state.cart = [];
      checkoutDiscount = null; checkoutUtrDraft = "";
      saveState();
      showToast(`Order ${orderId} — WhatsApp ma Send dabavvanu bhulta nahi!`);
      navigate("tracking");
    }
