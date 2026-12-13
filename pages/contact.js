/* ===== PAGE 9 - CONTACT US & FAQ ===== */
    function renderContactPage() {
      const faqs = [
        ["How do I place an order?", "Select your kurti size, add it to your bag, complete Prepaid UPI payment on the checkout screen, and send your order slip + payment screenshot on WhatsApp for instant confirmation."],
        ["What is the delivery charge and timeline?", `Buy any ${STORE_CONFIG.freeShippingMinItems} or more kurtis to enjoy 100% FREE delivery. For a single kurti order, a flat ₹${STORE_CONFIG.singleItemShipping} shipping fee applies. Orders are delivered within ${STORE_CONFIG.deliveryDays}.`],
        ["Do you offer Cash on Delivery (COD)?", "Currently we accept Prepaid UPI payments only (GPay, PhonePe, Paytm, BHIM) to keep product prices low and prevent fake transit returns."],
        ["What is your Exchange Policy?", "We offer Only Exchange (no cash refunds) strictly if there is a size issue or if you receive a wrong/damaged product. A clear, uncut 360° parcel unboxing video from opening the sealed package is mandatory for any exchange request."]
      ];
      return `
        <div class="container">
          <div class="grid-2">
            <div class="panel-card">
              <div class="rack-eyebrow">Support Desk</div>
              <h2 style="font-size:30px; margin:4px 0 10px;">Contact Us</h2>
              <p style="font-size:13.5px; color:var(--muted); margin-bottom:16px;">Need help with kurti measurements, fabric details, or an existing order? Reach us directly:</p>
              <div style="font-size:13.5px; line-height:2; margin-bottom:16px;">
                <div><strong>Brand:</strong> ${STORE_CONFIG.brandName}</div>
                <div><strong>Email:</strong> ${STORE_CONFIG.supportEmail}</div>
                <div><strong>Support Hours:</strong> Mon – Sat, 10:00 AM – 7:00 PM IST</div>
              </div>
              <a href="https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('Hi ' + STORE_CONFIG.brandName + '! I have a query.')}" target="_blank" class="cta-accent">Chat on WhatsApp</a>
            </div>
            <div class="panel-card">
              <h2 style="font-size:28px; margin-bottom:10px;">Frequently Asked Questions</h2>
              ${faqs.map(([q, a]) => `<div class="faq-item"><div class="faq-q">${q}</div><div class="faq-a">${a}</div></div>`).join("")}
            </div>
          </div>
        </div>
      `;
    }
