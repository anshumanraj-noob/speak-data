class SpeakDataStorage {
  constructor() {
    this.dbName = 'SpeakDataDB';
    this.dbVersion = 1;
    this.db = null;
    this._lastDeleted = null;
    this._lastUndoAction = null; // { type: 'delete'|'update', entry, previousEntry }
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
      });
    }
  }

  _generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'bb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  _getTodayKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  init() {
    if (this.db) {
      return Promise.resolve(this.db);
    }

    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }

      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains('sales')) {
          const salesStore = db.createObjectStore('sales', { keyPath: 'id' });
          salesStore.createIndex('timestamp', 'timestamp', { unique: false });
          salesStore.createIndex('synced', 'synced', { unique: false });
        }

        if (!db.objectStoreNames.contains('config')) {
          db.createObjectStore('config', { keyPath: 'key' });
        }

        if (!db.objectStoreNames.contains('vocabulary')) {
          db.createObjectStore('vocabulary', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        reject(event.target.error || new Error('Failed to open SpeakDataDB'));
      };
    });
  }

  async _withStore(storeName, mode, operation) {
    await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      let req;
      try {
        req = operation(store, tx);
      } catch (err) {
        reject(err);
        return;
      }

      if (req && typeof req === 'object' && 'onsuccess' in req) {
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } else {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      }
    });
  }

  async saveSale(entry) {
    const nowIso = new Date().toISOString();
    const sale = {
      id: entry.id || this._generateId(),
      serialNo: Number(entry.serialNo) || 1,
      timestamp: entry.timestamp || nowIso,
      item: String(entry.item || '').trim(),
      quantity: Number(entry.quantity) || 0,
      pricePerUnit: Number(entry.pricePerUnit) || 0,
      total: Number(entry.total) || 0,
      customer: String(entry.customer || 'Walk-in').trim(),
      paymentStatus: entry.paymentStatus === 'pending' ? 'pending' : 'paid',
      soldBy: String(entry.soldBy || 'Salesperson').trim(),
      narration: String(entry.narration || '').trim(),
      edited: Boolean(entry.edited),
      synced: typeof entry.synced === 'boolean' ? entry.synced : Boolean(this.isOnline)
    };

    await this._withStore('sales', 'readwrite', (store) => store.put(sale));
    return sale;
  }

  async getAllSales() {
    const all = await this._withStore('sales', 'readonly', (store) => store.getAll());
    return Array.isArray(all) ? all : [];
  }

  async getTodaySales() {
    return this.getSalesByRange('today');
  }

  async getSalesByRange(range = 'today', customDateKey = '') {
    const all = await this.getAllSales();
    const now = new Date();
    const todayKey = this._getTodayKey(now);
    const yesterdayDt = new Date(now);
    yesterdayDt.setDate(now.getDate() - 1);
    const yesterdayKey = this._getTodayKey(yesterdayDt);
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const filtered = all.filter((s) => {
      if (!s || !s.timestamp) return false;
      const dt = new Date(s.timestamp);
      if (Number.isNaN(dt.getTime())) return false;
      if (range === 'all') return true;
      if (range === 'date' && customDateKey) return this._getTodayKey(dt) === customDateKey;
      if (range === 'yesterday') return this._getTodayKey(dt) === yesterdayKey;
      if (range === 'week') return dt.getTime() >= weekStart.getTime();
      return this._getTodayKey(dt) === todayKey;
    });

    filtered.sort((a, b) => {
      const ta = new Date(a.timestamp || 0).getTime();
      const tb = new Date(b.timestamp || 0).getTime();
      if (range === 'today' || range === 'yesterday' || range === 'date') {
        return (Number(a.serialNo) || 0) - (Number(b.serialNo) || 0);
      }
      return tb - ta;
    });
    return filtered;
  }

  async getSaleById(id) {
    if (!id) return null;
    const item = await this._withStore('sales', 'readonly', (store) => store.get(id));
    return item || null;
  }

  async updateSale(id, changes) {
    const existing = await this.getSaleById(id);
    if (!existing) {
      return null;
    }

    const previousSnapshot = { ...existing };
    const updated = {
      ...existing,
      ...changes,
      id: existing.id,
      edited: changes && typeof changes.edited === 'boolean' ? changes.edited : true,
      synced: this.isOnline ? Boolean(changes && typeof changes.synced === 'boolean' ? changes.synced : existing.synced) : false
    };

    if (changes && ('quantity' in changes || 'pricePerUnit' in changes) && !('total' in changes)) {
      updated.total = (Number(updated.quantity) || 0) * (Number(updated.pricePerUnit) || 0);
    }

    this._lastUndoAction = {
      type: 'update',
      entry: updated,
      previousEntry: previousSnapshot
    };

    await this._withStore('sales', 'readwrite', (store) => store.put(updated));
    return updated;
  }

  async deleteSale(id) {
    const existing = await this.getSaleById(id);
    if (!existing) {
      return null;
    }

    this._lastDeleted = { ...existing };
    this._lastUndoAction = {
      type: 'delete',
      entry: { ...existing },
      previousEntry: { ...existing }
    };

    await this._withStore('sales', 'readwrite', (store) => store.delete(id));
    return existing;
  }

  getDeletedSale() {
    return this._lastDeleted;
  }

  getLastUndoAction() {
    return this._lastUndoAction;
  }

  async undoLastAction() {
    const action = this._lastUndoAction;
    if (!action || !action.previousEntry) {
      return null;
    }

    const restored = { ...action.previousEntry };
    await this._withStore('sales', 'readwrite', (store) => store.put(restored));
    if (action.type === 'delete') {
      this._lastDeleted = null;
    }
    this._lastUndoAction = null;
    return restored;
  }

  async saveUser(user) {
    const record = { key: 'user', value: user || null };
    await this._withStore('config', 'readwrite', (store) => store.put(record));
    try {
      if (typeof localStorage !== 'undefined') {
        if (user) {
          localStorage.setItem('speakdata_user', JSON.stringify(user));
        } else {
          localStorage.removeItem('speakdata_user');
        }
      }
    } catch (_e) { /* ignore */ }
    return user;
  }

  async getUser() {
    const record = await this._withStore('config', 'readonly', (store) => store.get('user'));
    if (record && record.value) return record.value;
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('speakdata_user');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            await this._withStore('config', 'readwrite', (store) => store.put({ key: 'user', value: parsed }));
            return parsed;
          }
        }
      }
    } catch (_e) { /* ignore */ }
    return null;
  }

  async clearUser() {
    await this._withStore('config', 'readwrite', (store) => store.delete('user'));
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('speakdata_user');
      }
    } catch (_e) { /* ignore */ }
  }

  async saveOwnerConfig(config) {
    const record = { key: 'ownerConfig', value: config || null };
    await this._withStore('config', 'readwrite', (store) => store.put(record));
    return config;
  }

  async getOwnerConfig() {
    const record = await this._withStore('config', 'readonly', (store) => store.get('ownerConfig'));
    return record ? record.value : null;
  }

  async saveVocabulary(vocab) {
    const clean = {
      items: Array.isArray(vocab && vocab.items) ? [...new Set(vocab.items.filter(Boolean))] : [],
      customers: Array.isArray(vocab && vocab.customers) ? [...new Set(vocab.customers.filter(Boolean))] : []
    };
    await this._withStore('vocabulary', 'readwrite', (store) =>
      store.put({ key: 'businessVocab', value: clean })
    );
    return clean;
  }

  async getVocabulary() {
    const record = await this._withStore('vocabulary', 'readonly', (store) =>
      store.get('businessVocab')
    );
    if (record && record.value) {
      return {
        items: Array.isArray(record.value.items) ? record.value.items : [],
        customers: Array.isArray(record.value.customers) ? record.value.customers : []
      };
    }
    return {
      items: ['Inverter Stand', 'Battery', 'Solar Panel', 'Ceiling Fan', 'Table Lamp', 'Stabilizer'],
      customers: ['Nirmal Furniture', 'Rahim Stores', 'Gupta Electronics', 'Modern Electricals']
    };
  }

  async saveSettings(settings) {
    const record = { key: 'appSettings', value: settings || {} };
    await this._withStore('config', 'readwrite', (store) => store.put(record));
    return settings;
  }

  async getSettings() {
    const record = await this._withStore('config', 'readonly', (store) => store.get('appSettings'));
    const defaults = {
      darkTheme: true,
      textScale: 1,
      muteVoice: true,
      defaultWhatsApp: '',
      defaultEmail: '',
      gmailScriptUrl: '',
      voiceProvider: 'auto',
      voiceLanguage: 'hinglish',
      whisperModel: 'whisper-large-v3-turbo',
      voicePrompt: '',
      whisperApiKey: '',
      defaultProducts: ['Inverter Stand', 'Fridge Stand'],
      defaultCustomers: ['Nirmal Furniture', 'Ashok Furniture', 'Rahim Stores', 'Gupta Electronics']
    };
    if (!record || !record.value) return defaults;
    return {
      ...defaults,
      ...record.value,
      defaultProducts: Array.isArray(record.value.defaultProducts)
        ? record.value.defaultProducts
        : defaults.defaultProducts,
      defaultCustomers: Array.isArray(record.value.defaultCustomers)
        ? record.value.defaultCustomers
        : defaults.defaultCustomers
    };
  }

  async clearDay() {
    const today = await this.getTodaySales();
    for (const sale of today) {
      await this._withStore('sales', 'readwrite', (store) => store.delete(sale.id));
    }
  }

  async getUnsyncedSales() {
    const all = await this.getAllSales();
    return all.filter((s) => s && s.synced === false);
  }

  async markSynced(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      return 0;
    }
    let count = 0;
    for (const id of ids) {
      const sale = await this.getSaleById(id);
      if (sale) {
        sale.synced = true;
        await this._withStore('sales', 'readwrite', (store) => store.put(sale));
        count++;
      }
    }
    return count;
  }
}

if (typeof window !== 'undefined') {
  window.SpeakDataStorage = SpeakDataStorage;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SpeakDataStorage;
}
