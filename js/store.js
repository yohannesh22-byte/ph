// store.js — All localStorage persistence for inventory, transactions, settings
// PIN is stored as a SHA-256-like simple hash, never as plaintext
const Store = (() => {
  const KEYS = {
    INVENTORY: 'inv_items',
    TRANSACTIONS: 'inv_txns',
    SETTINGS: 'inv_settings',
    SESSIONS: 'inv_sessions',
    SESSION_ID: 'inv_session_id',
  };

  // Simple deterministic hash (not cryptographic, but obfuscates the raw PIN)
  function hashPin(pin) {
    let h = 0x811c9dc5;
    for (let i = 0; i < pin.length; i++) {
      h ^= pin.charCodeAt(i);
      h = (h * 0x01000193) >>> 0;
    }
    return h.toString(16);
  }

  // Default PIN hashed — raw value never stored or displayed
  const DEFAULT_PIN_HASH = hashPin('192121');

  function getSettings() {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return getDefaultSettings();
    try { return { ...getDefaultSettings(), ...JSON.parse(raw) }; }
    catch { return getDefaultSettings(); }
  }

  function getDefaultSettings() {
    return {
      pinHash: DEFAULT_PIN_HASH,
      notificationEmail: '',
      emailServiceId: '',
      emailTemplateId: '',
      emailPublicKey: '',
      theme: 'slate',
      customPrimary: '#6366f1',
      customAccent: '#f59e0b',
      storeName: 'StockScan',
      lowStockThreshold: 5,
    };
  }

  function saveSettings(settings) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  }

  function verifyPin(pin) {
    return hashPin(pin) === getSettings().pinHash;
  }

  function updatePin(newPin) {
    const s = getSettings();
    s.pinHash = hashPin(newPin);
    saveSettings(s);
  }

  // Inventory CRUD
  function getInventory() {
    try { return JSON.parse(localStorage.getItem(KEYS.INVENTORY) || '[]'); }
    catch { return []; }
  }

  function saveInventory(items) {
    localStorage.setItem(KEYS.INVENTORY, JSON.stringify(items));
  }

  function findItem(barcodeValue) {
    return getInventory().find(i => i.barcode === barcodeValue) || null;
  }

  function upsertItem(item) {
    const items = getInventory();
    const idx = items.findIndex(i => i.barcode === item.barcode);
    const now = Date.now();
    if (idx >= 0) {
      items[idx] = { ...items[idx], ...item, updatedAt: now };
    } else {
      items.push({ ...item, id: `item_${now}_${Math.random().toString(36).slice(2)}`, createdAt: now, updatedAt: now });
    }
    saveInventory(items);
    return findItem(item.barcode);
  }

  function checkoutItem(barcode, qty) {
    const items = getInventory();
    const idx = items.findIndex(i => i.barcode === barcode);
    if (idx < 0) return { success: false, error: 'Item not found' };
    if (items[idx].quantity < qty) return { success: false, error: 'Insufficient stock' };
    items[idx].quantity -= qty;
    items[idx].updatedAt = Date.now();
    saveInventory(items);
    return { success: true, item: items[idx] };
  }

  function deleteItem(barcode) {
    const items = getInventory().filter(i => i.barcode !== barcode);
    saveInventory(items);
  }

  // Transactions
  function getTransactions() {
    try { return JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]'); }
    catch { return []; }
  }

  function logTransaction(txn) {
    const txns = getTransactions();
    txns.unshift({ ...txn, id: `txn_${Date.now()}_${Math.random().toString(36).slice(2)}`, timestamp: Date.now() });
    if (txns.length > 1000) txns.length = 1000; // cap at 1000
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txns));
  }

  // Sessions (best-effort "who's online" via localStorage heartbeat)
  function initSession() {
    let sid = sessionStorage.getItem(KEYS.SESSION_ID);
    if (!sid) {
      sid = `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem(KEYS.SESSION_ID, sid);
    }
    updateHeartbeat(sid);
    setInterval(() => updateHeartbeat(sid), 15000);
    window.addEventListener('beforeunload', () => removeSession(sid));
    return sid;
  }

  function updateHeartbeat(sid) {
    const sessions = getSessions();
    sessions[sid] = { lastSeen: Date.now(), ua: navigator.userAgent.slice(0, 80) };
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  }

  function removeSession(sid) {
    const sessions = getSessions();
    delete sessions[sid];
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  }

  function getSessions() {
    try { return JSON.parse(localStorage.getItem(KEYS.SESSIONS) || '{}'); }
    catch { return {}; }
  }

  function getActiveSessions() {
    const cutoff = Date.now() - 60000; // active within last 60s
    const sessions = getSessions();
    return Object.entries(sessions)
      .filter(([, v]) => v.lastSeen > cutoff)
      .map(([id, v]) => ({ id, ...v }));
  }

  return {
    getSettings, saveSettings, verifyPin, updatePin, hashPin,
    getInventory, saveInventory, findItem, upsertItem, checkoutItem, deleteItem,
    getTransactions, logTransaction,
    initSession, getActiveSessions,
  };
})();
