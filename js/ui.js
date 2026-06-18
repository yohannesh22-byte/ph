// ui.js — Shared UI helpers: toast, modal, PIN prompt
const UI = (() => {
  // Toast notifications
  function toast(type, title, msg, duration = 4000) {
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <span class="toast-icon">${icons[type] || 'ℹ'}</span>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
      </div>
      <button class="toast-close" aria-label="Dismiss">×</button>
    `;
    el.querySelector('.toast-close').onclick = () => removeToast(el);
    container.appendChild(el);
    if (duration) setTimeout(() => removeToast(el), duration);
    return el;
  }

  function removeToast(el) {
    if (!el || el.classList.contains('removing')) return;
    el.classList.add('removing');
    setTimeout(() => el.remove(), 300);
  }

  // Generic modal
  function modal({ title, content, footer, onClose }) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-title">${title}</div>
        <div class="modal-body">${content}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    `;
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) close();
    });
    document.body.appendChild(backdrop);
    const m = backdrop.querySelector('.modal');

    function close() {
      backdrop.remove();
      if (onClose) onClose();
    }

    return { el: m, close };
  }

  // PIN prompt — returns a promise resolving to true/false
  function promptPin() {
    return new Promise(resolve => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      backdrop.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal-title">🔐 Owner Access</div>
          <p class="text-muted" style="font-size:0.88rem">Enter your PIN to continue.</p>
          <div class="pin-input-wrapper" id="pin-dots">
            <input class="pin-digit" maxlength="1" inputmode="numeric" pattern="[0-9]" aria-label="PIN digit 1">
            <input class="pin-digit" maxlength="1" inputmode="numeric" pattern="[0-9]" aria-label="PIN digit 2">
            <input class="pin-digit" maxlength="1" inputmode="numeric" pattern="[0-9]" aria-label="PIN digit 3">
            <input class="pin-digit" maxlength="1" inputmode="numeric" pattern="[0-9]" aria-label="PIN digit 4">
            <input class="pin-digit" maxlength="1" inputmode="numeric" pattern="[0-9]" aria-label="PIN digit 5">
            <input class="pin-digit" maxlength="1" inputmode="numeric" pattern="[0-9]" aria-label="PIN digit 6">
          </div>
          <div id="pin-error" style="color:var(--danger);font-size:0.82rem;text-align:center;min-height:1rem;"></div>
          <div class="modal-footer">
            <button class="btn btn-ghost btn-sm" id="pin-cancel">Cancel</button>
            <button class="btn btn-primary btn-sm" id="pin-submit">Unlock</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
      const inputs = backdrop.querySelectorAll('.pin-digit');
      const errEl = backdrop.querySelector('#pin-error');

      // Auto-advance and backspace
      inputs.forEach((inp, i) => {
        inp.addEventListener('input', () => {
          inp.value = inp.value.replace(/\D/g, '').slice(-1);
          if (inp.value && i < inputs.length - 1) inputs[i + 1].focus();
        });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Backspace' && !inp.value && i > 0) inputs[i - 1].focus();
          if (e.key === 'Enter') verify();
        });
        inp.addEventListener('paste', e => {
          e.preventDefault();
          const paste = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
          paste.split('').forEach((ch, j) => { if (inputs[i + j]) inputs[i + j].value = ch; });
          const nextEmpty = [...inputs].findIndex(x => !x.value);
          if (nextEmpty >= 0) inputs[nextEmpty].focus();
        });
      });
      inputs[0].focus();

      function verify() {
        const pin = [...inputs].map(x => x.value).join('');
        if (pin.length < 6) { errEl.textContent = 'Enter all 6 digits.'; return; }
        if (Store.verifyPin(pin)) {
          backdrop.remove();
          resolve(true);
        } else {
          errEl.textContent = 'Incorrect PIN. Try again.';
          inputs.forEach(x => x.value = '');
          inputs[0].focus();
        }
      }

      backdrop.querySelector('#pin-submit').onclick = verify;
      backdrop.querySelector('#pin-cancel').onclick = () => { backdrop.remove(); resolve(false); };
    });
  }

  // Confirm dialog
  function confirm({ title, message, confirmLabel = 'Confirm', danger = false }) {
    return new Promise(resolve => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      backdrop.innerHTML = `
        <div class="modal">
          <div class="modal-title">${title}</div>
          <p class="text-muted" style="font-size:0.9rem">${message}</p>
          <div class="modal-footer">
            <button class="btn btn-ghost btn-sm" id="conf-cancel">Cancel</button>
            <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm" id="conf-ok">${confirmLabel}</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
      backdrop.querySelector('#conf-ok').onclick = () => { backdrop.remove(); resolve(true); };
      backdrop.querySelector('#conf-cancel').onclick = () => { backdrop.remove(); resolve(false); };
    });
  }

  // Format helpers
  function formatDate(ts) {
    return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function formatCurrency(n) {
    return '$' + Number(n || 0).toFixed(2);
  }

  function timeAgo(ts) {
    const diff = Date.now() - ts;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  }

  return { toast, modal, promptPin, confirm, formatDate, formatCurrency, timeAgo };
})();
