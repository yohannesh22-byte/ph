// email.js — Client-side email via EmailJS
// -----------------------------------------------------------------------
// SETUP REQUIRED:
//   1. Create a free account at https://www.emailjs.com
//   2. Add an Email Service (e.g. Gmail) → note your Service ID
//   3. Create an Email Template with these variables:
//        {{to_email}}  {{item_name}}  {{barcode}}  {{quantity}}  {{timestamp}}  {{store_name}}
//      Note your Template ID.
//   4. Go to Account → Public Key and note it.
//   5. Enter all three values in the Settings page of this app.
// -----------------------------------------------------------------------
const Email = (() => {
  let initialized = false;

  function init(publicKey) {
    if (!publicKey || initialized) return;
    if (typeof emailjs === 'undefined') return;
    emailjs.init(publicKey);
    initialized = true;
  }

  async function sendCheckoutNotification({ itemName, barcode, quantity, timestamp, storeName, toEmail, serviceId, templateId }) {
    if (!toEmail || !serviceId || !templateId) {
      console.warn('Email not configured — skipping notification.');
      return { sent: false, reason: 'not_configured' };
    }
    if (typeof emailjs === 'undefined') {
      console.warn('EmailJS library not loaded.');
      return { sent: false, reason: 'library_missing' };
    }
    try {
      await emailjs.send(serviceId, templateId, {
        to_email: toEmail,
        item_name: itemName,
        barcode: barcode,
        quantity: quantity,
        timestamp: new Date(timestamp).toLocaleString(),
        store_name: storeName || 'StockScan',
      });
      return { sent: true };
    } catch (err) {
      console.error('EmailJS error:', err);
      return { sent: false, reason: err.text || String(err) };
    }
  }

  return { init, sendCheckoutNotification };
})();
