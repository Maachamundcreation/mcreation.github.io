/* ===== PAGE 6 - MY ACCOUNT / LOGIN ===== */
    function renderAccountPage() {
      const u = state.user || {};
      return `
        <div class="container">
          <div class="section-head"><h2>My Account &amp; Quick Profile</h2><button class="link-subtle" onclick="navigate('tracking')">Order History (${state.orders.length}) →</button></div>
          <div class="panel-card" style="max-width:560px;">
            <p style="font-size:13px; color:var(--muted); margin-bottom:14px;">Save your details once on this device for instant 1-tap checkout without passwords.</p>
            <form onsubmit="saveAccountProfile(event)">
              <div class="form-group"><label>Full Name</label><input required class="form-input" id="accName" value="${escapeHtml(u.name || '')}" /></div>
              <div class="grid-2">
                <div class="form-group"><label>Mobile / WhatsApp Number</label><input required class="form-input" id="accPhone" value="${escapeHtml(u.phone || '')}" /></div>
                <div class="form-group"><label>Email</label><input type="email" class="form-input" id="accEmail" value="${escapeHtml(u.email || '')}" /></div>
              </div>
              <div class="form-group"><label>Saved Delivery Address</label><textarea rows="2" class="form-textarea" id="accAddress">${escapeHtml(u.address || '')}</textarea></div>
              <div class="grid-2">
                <div class="form-group"><label>City &amp; State</label><input class="form-input" id="accCity" value="${escapeHtml(u.city || '')}" /></div>
                <div class="form-group"><label>Pincode</label><input class="form-input" id="accPin" value="${escapeHtml(u.pin || '')}" /></div>
              </div>
              <button type="submit" class="cta-primary">Save Profile</button>
            </form>
          </div>
        </div>
      `;
    }

    function saveAccountProfile(e) {
      e.preventDefault();
      state.user = {
        name: document.getElementById("accName").value.trim(),
        phone: document.getElementById("accPhone").value.trim(),
        email: document.getElementById("accEmail").value.trim(),
        address: document.getElementById("accAddress").value.trim(),
        city: document.getElementById("accCity").value.trim(),
        pin: document.getElementById("accPin").value.trim()
      };
      saveState();
      showToast("Profile Saved!");
    }
