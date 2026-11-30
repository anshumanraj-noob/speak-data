class SpeakDataUI {
  constructor(options = {}) {
    this.speech = options.speech || null;
    this._toastTimer = null;
    this._hasUndoableAction = false;
    this._lastSales = [];
    this._lastCallbacks = {};
    this._stylesInjected = false;
    this._activeRecognition = null;

    this._initWhenReady();
  }

  _initWhenReady() {
    if (typeof document === 'undefined') {
      return;
    }

    const setup = () => {
      this._injectStyles();
      this._bindNavigation();
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setup, { once: true });
    } else {
      setup();
    }
  }

  _injectStyles() {
    if (this._stylesInjected || !document.head) {
      return;
    }
    if (document.getElementById('SpeakData-ui-styles')) {
      this._stylesInjected = true;
      return;
    }

    const style = document.createElement('style');
    style.id = 'SpeakData-ui-styles';
    style.textContent = `
      .bb-hidden {
        display: none !important;
      }
      .bb-card {
        background: var(--color-card, #ffffff);
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 4px 18px rgba(15, 23, 42, 0.08);
        max-width: 480px;
        margin: 16px auto;
        font-family: system-ui, -apple-system, sans-serif;
        color: var(--color-text, #141414);
      }
      .bb-title {
        font-size: 26px;
        font-weight: 700;
        margin: 0 0 6px 0;
        color: var(--color-text, #141414);
      }
      .bb-subtitle {
        font-size: 16px;
        color: var(--color-muted, #3f3f46);
        margin: 0 0 20px 0;
      }
      .bb-form-group {
        margin-bottom: 18px;
      }
      .bb-label {
        display: block;
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 8px;
        color: var(--color-text, #18181b);
      }
      .bb-input {
        width: 100%;
        min-height: 56px;
        padding: 12px 14px;
        font-size: 20px;
        border: 2px solid var(--color-border-strong, #cbd5e1);
        border-radius: 12px;
        box-sizing: border-box;
        background: var(--color-bg, #f8fafc);
        color: var(--color-text, #141414);
      }
      .bb-input:focus {
        outline: none;
        border-color: #3f3f46;
        background: var(--color-card, #ffffff);
      }
      .bb-error-text {
        color: #dc2626;
        font-size: 15px;
        font-weight: 600;
        margin-top: 8px;
        min-height: 20px;
      }
      .bb-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 64px;
        min-width: 64px;
        padding: 12px 20px;
        font-size: 19px;
        font-weight: 700;
        border: none;
        border-radius: 14px;
        cursor: pointer;
        touch-action: manipulation;
        transition: transform 0.1s ease, opacity 0.15s ease;
      }
      .bb-btn:active {
        transform: scale(0.98);
      }
      .bb-btn-full {
        width: 100%;
      }
      .bb-btn-sm {
        min-height: 48px;
        min-width: 48px;
        padding: 8px 14px;
        font-size: 15px;
        border-radius: 10px;
      }
      .bb-btn-primary {
        background: #3f3f46;
        color: #ffffff;
      }
      .bb-btn-success {
        background: #16a34a;
        color: #ffffff;
      }
      .bb-btn-warning {
        background: #52525b;
        color: #ffffff;
      }
      .bb-btn-danger {
        background: #dc2626;
        color: #ffffff;
      }
      .bb-btn-secondary {
        background: var(--color-surface-subtle, #e2e8f0);
        color: var(--color-text, #141414);
      }
      .bb-radio-group {
        display: flex;
        gap: 12px;
      }
      .bb-radio-card {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 60px;
        padding: 10px 14px;
        border: 2px solid var(--color-border-strong, #cbd5e1);
        border-radius: 12px;
        font-size: 18px;
        font-weight: 600;
        cursor: pointer;
        background: var(--color-bg, #f8fafc);
        color: var(--color-text, #141414);
      }
      .bb-radio-card input[type="radio"] {
        width: 22px;
        height: 22px;
      }
      .bb-radio-card.selected {
        border-color: #3f3f46;
        background: var(--color-primary-light, #27272a);
        color: var(--color-primary, #e4e4e7);
      }
      #confirmation-card.bb-confirm-sheet {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 900;
        background: var(--color-card, #ffffff);
        border-top-left-radius: 22px;
        border-top-right-radius: 22px;
        box-shadow: 0 -8px 30px rgba(15, 23, 42, 0.25);
        padding: 22px 18px 26px 18px;
        max-width: 560px;
        margin: 0 auto;
        transform: translateY(100%);
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      #confirmation-card.bb-confirm-sheet.bb-open {
        transform: translateY(0);
      }
      .bb-confirm-summary {
        font-size: 21px;
        line-height: 1.45;
        font-weight: 600;
        color: var(--color-text, #141414);
        margin: 0 0 14px 0;
      }
      .bb-field-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 16px;
      }
      .bb-chip-btn {
        min-height: 48px;
        padding: 6px 14px;
        font-size: 15px;
        font-weight: 600;
        border-radius: 999px;
        border: 1px solid var(--color-border-strong, #cbd5e1);
        background: var(--color-surface-subtle, #f1f5f9);
        color: var(--color-text, #27272a);
        cursor: pointer;
      }
      .bb-confirm-actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      #toast.bb-toast {
        position: fixed;
        top: 16px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 1200;
        min-width: 240px;
        max-width: calc(100vw - 32px);
        padding: 14px 20px;
        border-radius: 12px;
        color: #ffffff;
        font-size: 17px;
        font-weight: 600;
        text-align: center;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.22);
      }
      #toast.bb-toast-success { background: #16a34a; }
      #toast.bb-toast-error { background: #dc2626; }
      #toast.bb-toast-info { background: #3f3f46; }
      #toast.bb-toast-offline { background: #52525b; }
      .bb-empty-state {
        text-align: center;
        padding: 32px 16px;
        font-size: 18px;
        color: var(--color-muted, #71717a);
        font-weight: 500;
      }
      .bb-sale-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 16px;
        margin-bottom: 10px;
        background: var(--color-card, #ffffff);
        border: 1px solid var(--color-border, #e2e8f0);
        border-radius: 14px;
        box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
      }
      .bb-sale-main {
        flex: 1;
        min-width: 0;
      }
      .bb-sale-title {
        font-size: 18px;
        font-weight: 700;
        color: var(--color-text, #141414);
        margin-bottom: 4px;
      }
      .bb-sale-meta {
        font-size: 15px;
        color: var(--color-muted, #3f3f46);
      }
      .bb-sale-right {
        text-align: right;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;
      }
      .bb-sale-total {
        font-size: 19px;
        font-weight: 700;
        color: var(--color-text, #141414);
      }
      .bb-badge {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 700;
        text-transform: capitalize;
      }
      .bb-badge-paid {
        background: #dcfce7;
        color: #166534;
      }
      .bb-badge-pending {
        background: #e4e4e7;
        color: #27272a;
      }
      .bb-badge-edited {
        background: #27272a;
        color: #e4e4e7;
        margin-left: 6px;
      }
      .bb-table-wrap {
        width: 100%;
        overflow-x: auto;
        max-height: 62vh;
        overflow-y: auto;
        border: 1px solid var(--color-border-strong, #cbd5e1);
        border-radius: 12px;
        background: var(--color-card, #ffffff);
      }
      .bb-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 16px;
        min-width: 720px;
        color: var(--color-text, #141414);
      }
      .bb-table thead th {
        position: sticky;
        top: 0;
        z-index: 2;
        background: var(--color-surface-subtle, #f1f5f9);
        color: var(--color-text, #141414);
        font-weight: 700;
        text-align: left;
        padding: 14px 12px;
        border-bottom: 2px solid var(--color-border-strong, #cbd5e1);
        white-space: nowrap;
      }
      .bb-table tbody td {
        padding: 10px 12px;
        border-bottom: 1px solid var(--color-border, #e2e8f0);
        vertical-align: middle;
        color: var(--color-text, #141414);
      }
      .bb-table tfoot td {
        position: sticky;
        bottom: 0;
        background: var(--color-surface-subtle, #f8fafc);
        color: var(--color-text, #141414);
        font-weight: 700;
        font-size: 18px;
        padding: 14px 12px;
        border-top: 2px solid var(--color-border-strong, #a1a1aa);
      }
      .bb-editable-btn {
        min-height: 48px;
        min-width: 56px;
        padding: 6px 10px;
        font-size: 16px;
        font-weight: 600;
        border: 1px dashed var(--color-border-strong, #a1a1aa);
        border-radius: 8px;
        background: var(--color-bg, #f8fafc);
        color: var(--color-text, #141414);
        cursor: pointer;
        text-align: left;
      }
      .bb-cell-input {
        width: 96px;
        min-height: 48px;
        padding: 6px 8px;
        font-size: 17px;
        font-weight: 600;
        border: 2px solid #3f3f46;
        border-radius: 8px;
        box-sizing: border-box;
        background: var(--color-bg, #f8fafc);
        color: var(--color-text, #141414);
      }
      .bb-undo-bar {
        position: fixed;
        left: 16px;
        right: 16px;
        bottom: 18px;
        z-index: 950;
        max-width: 520px;
        margin: 0 auto;
        background: #141414;
        color: #ffffff;
        padding: 12px 16px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.3);
      }
      .bb-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1100;
        background: rgba(15, 23, 42, 0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .bb-modal-box {
        width: 100%;
        max-width: 440px;
        background: var(--color-card, #ffffff);
        color: var(--color-text, #141414);
        border-radius: 18px;
        padding: 22px;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.25);
      }
      .bb-modal-title {
        font-size: 21px;
        font-weight: 700;
        color: var(--color-text, #141414);
        margin: 0 0 16px 0;
      }
      .bb-modal-actions {
        display: flex;
        gap: 12px;
        margin-top: 16px;
      }
      .bb-modal-actions > * {
        flex: 1;
      }
      .bb-input-row {
        display: flex;
        gap: 10px;
        align-items: stretch;
      }
      .bb-input-row .bb-input {
        flex: 1;
      }
    `;
    document.head.appendChild(style);
    this._stylesInjected = true;
  }

  _bindNavigation() {
    const navMic = document.getElementById('nav-mic');
    const navEdit = document.getElementById('nav-edit');

    if (navMic && !navMic.dataset.bbBound) {
      navMic.dataset.bbBound = 'true';
      navMic.addEventListener('click', () => {
        this.showScreen('mic-view');
      });
    }

    if (navEdit && !navEdit.dataset.bbBound) {
      navEdit.dataset.bbBound = 'true';
      navEdit.addEventListener('click', () => {
        this.showScreen('edit-view');
      });
    }
  }

  _normalizeId(id) {
    return String(id || '').replace(/^#/, '');
  }

  _getEl(id) {
    if (typeof document === 'undefined') {
      return null;
    }
    return document.getElementById(this._normalizeId(id));
  }

  _escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  formatNumber(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return '0';
    }
    const negative = num < 0;
    const abs = Math.abs(num);
    const rounded = Math.round(abs * 100) / 100;
    const parts = String(rounded).split('.');
    let intPart = parts[0];
    const decPart = parts[1];

    if (intPart.length > 3) {
      const lastThree = intPart.slice(-3);
      const rest = intPart.slice(0, -3);
      const formattedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      intPart = formattedRest + ',' + lastThree;
    }

    const result = decPart ? `${intPart}.${decPart}` : intPart;
    return negative ? `-${result}` : result;
  }

  formatCurrency(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return '₹0';
    }
    if (num < 0) {
      return `-₹${this.formatNumber(Math.abs(num))}`;
    }
    return `₹${this.formatNumber(num)}`;
  }

  _hideElement(el) {
    if (!el) {
      return;
    }
    el.style.display = 'none';
    el.classList.remove('active');
    el.classList.add('bb-hidden', 'hidden');
    el.setAttribute('aria-hidden', 'true');
  }

  _showElement(el, displayMode = 'block') {
    if (!el) {
      return;
    }
    el.classList.remove('bb-hidden', 'hidden');
    el.classList.add('active');
    el.removeAttribute('hidden');
    el.setAttribute('aria-hidden', 'false');
    el.style.display = displayMode;
  }

  hideAllScreens() {
    const screens = ['login-screen', 'setup-screen', 'app-screen'];
    screens.forEach((id) => {
      this._hideElement(this._getEl(id));
    });
  }

  showScreen(screenId) {
    const id = this._normalizeId(screenId);
    const views = ['mic-view', 'dashboard-view', 'edit-view', 'settings-view'];

    if (views.includes(id)) {
      const appScreen = this._getEl('app-screen');
      this.hideAllScreens();
      this._showElement(appScreen);

      const topbar = typeof document !== 'undefined' ? document.querySelector('.app-topbar') : null;
      if (topbar) {
        topbar.style.display = id === 'mic-view' ? 'flex' : 'none';
      }

      views.forEach((v) => {
        const el = this._getEl(v);
        if (v === id) {
          this._showElement(el);
        } else {
          this._hideElement(el);
        }
      });
      return;
    }

    this.hideAllScreens();
    this._showElement(this._getEl(id));
  }

  showLoginScreen(onLogin, onCancel) {
    this._injectStyles();
    this.showScreen('login-screen');
    const container = this._getEl('login-screen');
    if (!container) {
      return;
    }

    container.innerHTML = `
      <div class="bb-login-split">
        <div class="bb-login-hero">
          <div class="bb-login-hero-bg" aria-hidden="true">
            <svg class="bb-bg-waves" viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="300" cy="280" r="140" stroke="#F8CB46" stroke-opacity="0.06" stroke-width="1.5"/>
              <circle cx="300" cy="280" r="200" stroke="#F8CB46" stroke-opacity="0.045" stroke-width="1.5" stroke-dasharray="8 8"/>
              <circle cx="300" cy="280" r="260" stroke="#FFFFFF" stroke-opacity="0.035" stroke-width="1"/>
              <path d="M40 460 Q 150 420, 260 460 T 480 460 T 600 460" stroke="#F8CB46" stroke-opacity="0.08" stroke-width="2" fill="none"/>
              <path d="M0 490 Q 140 450, 280 490 T 560 490" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5" fill="none"/>
            </svg>
          </div>

          <div class="bb-login-hero-top">
            <div class="bb-login-brand">
              <span class="bb-login-brand-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
              </span>
              <span class="bb-login-brand-text">Speak<span>Data</span></span>
            </div>
            <span class="bb-login-step-pill">Step 1 of 3 · Sign In</span>
          </div>

          <div class="bb-login-stage">
            <div class="bb-login-vector" aria-hidden="true">
              <svg viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="bbHeroCardGrad" x1="0" y1="0" x2="400" y2="260" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#1C1C20"/>
                    <stop offset="100%" stop-color="#0D0D0F"/>
                  </linearGradient>
                  <radialGradient id="bbHeroGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#F8CB46" stop-opacity="0.28"/>
                    <stop offset="100%" stop-color="#F8CB46" stop-opacity="0"/>
                  </radialGradient>
                </defs>
                <circle cx="200" cy="120" r="110" fill="url(#bbHeroGlow)"/>
                <rect x="20" y="20" width="360" height="220" rx="18" fill="url(#bbHeroCardGrad)" stroke="#27272A" stroke-width="1.5"/>
                <circle cx="42" cy="40" r="4" fill="#3F3F46"/>
                <circle cx="56" cy="40" r="4" fill="#3F3F46"/>
                <circle cx="70" cy="40" r="4" fill="#F8CB46"/>

                <!-- Orbiting pulse rings -->
                <circle cx="200" cy="116" r="56" stroke="#F8CB46" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="6 6"/>
                <circle cx="200" cy="116" r="42" fill="#F8CB46"/>
                <path d="M200 97a7 7 0 0 0-7 7v13a7 7 0 0 0 14 0v-13a7 7 0 0 0-7-7Zm13 20a13 13 0 0 1-26 0h-3.5a16.5 16.5 0 0 0 14.5 16.3V141h4v-7.7A16.5 16.5 0 0 0 216.5 117H213Z" fill="#000000"/>

                <!-- Animated equalizer bars -->
                <rect class="bb-vfx-bar bb-vfx-b1" x="64" y="104" width="5" height="24" rx="2.5" fill="#71717A"/>
                <rect class="bb-vfx-bar bb-vfx-b2" x="76" y="94" width="5" height="44" rx="2.5" fill="#F8CB46"/>
                <rect class="bb-vfx-bar bb-vfx-b3" x="88" y="86" width="5" height="60" rx="2.5" fill="#FFFFFF"/>
                <rect class="bb-vfx-bar bb-vfx-b4" x="100" y="98" width="5" height="36" rx="2.5" fill="#F8CB46"/>
                <rect class="bb-vfx-bar bb-vfx-b5" x="112" y="106" width="5" height="20" rx="2.5" fill="#71717A"/>

                <rect class="bb-vfx-bar bb-vfx-b5" x="283" y="106" width="5" height="20" rx="2.5" fill="#71717A"/>
                <rect class="bb-vfx-bar bb-vfx-b4" x="295" y="98" width="5" height="36" rx="2.5" fill="#F8CB46"/>
                <rect class="bb-vfx-bar bb-vfx-b3" x="307" y="86" width="5" height="60" rx="2.5" fill="#FFFFFF"/>
                <rect class="bb-vfx-bar bb-vfx-b2" x="319" y="94" width="5" height="44" rx="2.5" fill="#F8CB46"/>
                <rect class="bb-vfx-bar bb-vfx-b1" x="331" y="104" width="5" height="24" rx="2.5" fill="#71717A"/>

                <!-- Live parsed sale strip -->
                <rect x="44" y="182" width="312" height="40" rx="10" fill="#09090B" stroke="#27272A" stroke-width="1"/>
                <circle cx="62" cy="202" r="5" fill="#22C55E"/>
                <rect x="76" y="196" width="112" height="12" rx="4" fill="#E4E4E7"/>
                <rect x="196" y="198" width="44" height="8" rx="4" fill="#52525B"/>
                <rect x="286" y="194" width="54" height="16" rx="6" fill="#F8CB46"/>
              </svg>
            </div>

            <div class="bb-login-preview-pill">
              <span class="bb-preview-speaking">
                <span class="bb-preview-quote">“2 Inverter Stand sold to Ashok, ₹2,400”</span>
              </span>
              <span class="bb-preview-arrow">→</span>
              <span class="bb-preview-badge">Logged</span>
            </div>
          </div>

          <div class="bb-login-hero-bottom">
            <div class="bb-login-hero-copy">
              <h2>Log every sale with your voice.</h2>
              <p>Sign in once to start recording sales, tracking totals, and sending instant Excel reports.</p>
            </div>

            <div class="bb-login-steps" aria-label="Onboarding steps">
              <div class="bb-login-step active">
                <span class="bb-step-num">01</span>
                <span class="bb-step-label">Sign In</span>
              </div>
              <div class="bb-login-step">
                <span class="bb-step-num">02</span>
                <span class="bb-step-label">Setup</span>
              </div>
              <div class="bb-login-step">
                <span class="bb-step-num">03</span>
                <span class="bb-step-label">Speak &amp; Log</span>
              </div>
            </div>
          </div>
        </div>

        <div class="bb-login-panel">
          <div class="bb-login-panel-bg" aria-hidden="true">
            <svg viewBox="0 0 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="320" cy="90" r="95" stroke="#F8CB46" stroke-opacity="0.07" stroke-width="1.5"/>
              <circle cx="320" cy="90" r="145" stroke="#F8CB46" stroke-opacity="0.045" stroke-width="1" stroke-dasharray="6 8"/>
              <path d="M292 78a6 6 0 0 0-6 6v10a6 6 0 0 0 12 0V84a6 6 0 0 0-6-6Zm10 16a10 10 0 0 1-20 0h-3a13 13 0 0 0 11.5 12.8V112h3v-5.2A13 13 0 0 0 305 94h-3Z" fill="#F8CB46" fill-opacity="0.1"/>
              <rect x="34" y="340" width="4" height="20" rx="2" fill="#F8CB46" fill-opacity="0.18"/>
              <rect x="44" y="330" width="4" height="40" rx="2" fill="#FFFFFF" fill-opacity="0.1"/>
              <rect x="54" y="336" width="4" height="28" rx="2" fill="#F8CB46" fill-opacity="0.18"/>
              <rect x="64" y="343" width="4" height="14" rx="2" fill="#71717A" fill-opacity="0.2"/>
            </svg>
          </div>
          <div class="bb-login-form-wrap">
            <div class="bb-login-mobile-brand">
              <span class="bb-login-brand-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
              </span>
              <span class="bb-login-brand-text">Speak<span>Data</span></span>
            </div>
            <h1 class="bb-login-heading">Sign in</h1>
            <p class="bb-login-sub">Enter your name and phone number to continue.</p>
            <form id="bb-login-form" novalidate>
              <div class="bb-form-group">
                <label class="bb-label" for="bb-login-name">Your Name</label>
                <input
                  id="bb-login-name"
                  class="bb-input"
                  type="text"
                  placeholder="Enter your name"
                  autocomplete="name"
                  required
                />
              </div>
              <div class="bb-form-group">
                <label class="bb-label" for="bb-login-phone">Phone Number</label>
                <input
                  id="bb-login-phone"
                  class="bb-input"
                  type="tel"
                  inputmode="tel"
                  placeholder="10-digit phone number"
                  autocomplete="tel"
                  required
                />
              </div>
              <div id="bb-login-error" class="bb-error-text" role="alert"></div>
              <button type="submit" class="bb-btn bb-btn-primary bb-btn-full bb-login-submit">Continue</button>
              ${typeof onCancel === 'function' ? '<button type="button" id="bb-login-cancel" class="bb-btn bb-btn-secondary bb-btn-full" style="margin-top:8px;">Back to App</button>' : ''}
            </form>
          </div>
        </div>
      </div>
    `;

    const form = container.querySelector('#bb-login-form');
    const nameInput = container.querySelector('#bb-login-name');
    const phoneInput = container.querySelector('#bb-login-phone');
    const errorEl = container.querySelector('#bb-login-error');
    const cancelBtn = container.querySelector('#bb-login-cancel');
    if (cancelBtn && typeof onCancel === 'function') {
      cancelBtn.addEventListener('click', () => onCancel());
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      errorEl.textContent = '';

      const name = nameInput.value.trim();
      const rawPhone = phoneInput.value.trim();
      const phoneDigits = rawPhone.replace(/\D/g, '');

      if (!name) {
        errorEl.textContent = 'Please enter your name.';
        nameInput.focus();
        return;
      }

      if (phoneDigits.length < 10) {
        errorEl.textContent = 'Please enter a valid 10-digit phone number.';
        phoneInput.focus();
        return;
      }

      if (typeof onLogin === 'function') {
        onLogin({
          name,
          phone: rawPhone,
          pin: ''
        });
      }
    });
  }

  showSetupScreen(onSave) {
    this._injectStyles();
    this.showScreen('setup-screen');
    const container = this._getEl('setup-screen');
    if (!container) {
      return;
    }

    container.innerHTML = `
      <div class="bb-login-split">
        <div class="bb-login-hero">
          <div class="bb-login-hero-bg" aria-hidden="true">
            <svg class="bb-bg-waves" viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="300" cy="280" r="140" stroke="#F8CB46" stroke-opacity="0.06" stroke-width="1.5"/>
              <circle cx="300" cy="280" r="200" stroke="#F8CB46" stroke-opacity="0.045" stroke-width="1.5" stroke-dasharray="8 8"/>
              <circle cx="300" cy="280" r="260" stroke="#FFFFFF" stroke-opacity="0.035" stroke-width="1"/>
              <path d="M40 460 Q 150 420, 260 460 T 480 460 T 600 460" stroke="#F8CB46" stroke-opacity="0.08" stroke-width="2" fill="none"/>
              <path d="M0 490 Q 140 450, 280 490 T 560 490" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5" fill="none"/>
            </svg>
          </div>

          <div class="bb-login-hero-top">
            <div class="bb-login-brand">
              <span class="bb-login-brand-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
              </span>
              <span class="bb-login-brand-text">Speak<span>Data</span></span>
            </div>
            <span class="bb-login-step-pill">Step 2 of 3 · Setup</span>
          </div>

          <div class="bb-login-stage">
            <div class="bb-login-vector" aria-hidden="true">
              <svg viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="bbSetupCardGrad" x1="0" y1="0" x2="400" y2="260" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#1C1C20"/>
                    <stop offset="100%" stop-color="#0D0D0F"/>
                  </linearGradient>
                  <radialGradient id="bbSetupGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#F8CB46" stop-opacity="0.24"/>
                    <stop offset="100%" stop-color="#F8CB46" stop-opacity="0"/>
                  </radialGradient>
                </defs>
                <circle cx="200" cy="120" r="110" fill="url(#bbSetupGlow)"/>
                <rect x="20" y="20" width="360" height="220" rx="18" fill="url(#bbSetupCardGrad)" stroke="#27272A" stroke-width="1.5"/>
                <circle cx="42" cy="40" r="4" fill="#3F3F46"/>
                <circle cx="56" cy="40" r="4" fill="#3F3F46"/>
                <circle cx="70" cy="40" r="4" fill="#F8CB46"/>

                <!-- Report dispatch icon -->
                <circle cx="200" cy="112" r="52" stroke="#F8CB46" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="6 6"/>
                <circle cx="200" cy="112" r="38" fill="#F8CB46"/>
                <rect x="184" y="96" width="32" height="32" rx="6" stroke="#000000" stroke-width="2.5" fill="none"/>
                <path d="M192 106h16M192 113h16M192 120h10" stroke="#000000" stroke-width="2.5" stroke-linecap="round"/>

                <!-- Channel badges -->
                <rect x="44" y="182" width="146" height="40" rx="10" fill="#09090B" stroke="#27272A" stroke-width="1"/>
                <circle cx="62" cy="202" r="5" fill="#F8CB46"/>
                <rect x="76" y="196" width="84" height="12" rx="4" fill="#E4E4E7"/>

                <rect x="210" y="182" width="146" height="40" rx="10" fill="#09090B" stroke="#27272A" stroke-width="1"/>
                <circle cx="228" cy="202" r="5" fill="#22C55E"/>
                <rect x="242" y="196" width="84" height="12" rx="4" fill="#E4E4E7"/>
              </svg>
            </div>

            <div class="bb-login-preview-pill">
              <span class="bb-preview-speaking">
                <span class="bb-preview-quote">Daily Excel Report · 9:00 PM</span>
              </span>
              <span class="bb-preview-arrow">→</span>
              <span class="bb-preview-badge">Owner</span>
            </div>
          </div>

          <div class="bb-login-hero-bottom">
            <div class="bb-login-hero-copy">
              <h2>Send daily reports automatically.</h2>
              <p>Choose where your end-of-day Excel sales summary should be delivered.</p>
            </div>

            <div class="bb-login-steps" aria-label="Onboarding steps">
              <div class="bb-login-step">
                <span class="bb-step-num">01</span>
                <span class="bb-step-label">Sign In</span>
              </div>
              <div class="bb-login-step active">
                <span class="bb-step-num">02</span>
                <span class="bb-step-label">Setup</span>
              </div>
              <div class="bb-login-step">
                <span class="bb-step-num">03</span>
                <span class="bb-step-label">Speak &amp; Log</span>
              </div>
            </div>
          </div>
        </div>

        <div class="bb-login-panel">
          <div class="bb-login-panel-bg" aria-hidden="true">
            <svg viewBox="0 0 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="320" cy="90" r="95" stroke="#F8CB46" stroke-opacity="0.07" stroke-width="1.5"/>
              <circle cx="320" cy="90" r="145" stroke="#F8CB46" stroke-opacity="0.045" stroke-width="1" stroke-dasharray="6 8"/>
              <path d="M292 78a6 6 0 0 0-6 6v10a6 6 0 0 0 12 0V84a6 6 0 0 0-6-6Zm10 16a10 10 0 0 1-20 0h-3a13 13 0 0 0 11.5 12.8V112h3v-5.2A13 13 0 0 0 305 94h-3Z" fill="#F8CB46" fill-opacity="0.1"/>
              <rect x="34" y="340" width="4" height="20" rx="2" fill="#F8CB46" fill-opacity="0.18"/>
              <rect x="44" y="330" width="4" height="40" rx="2" fill="#FFFFFF" fill-opacity="0.1"/>
              <rect x="54" y="336" width="4" height="28" rx="2" fill="#F8CB46" fill-opacity="0.18"/>
              <rect x="64" y="343" width="4" height="14" rx="2" fill="#71717A" fill-opacity="0.2"/>
            </svg>
          </div>
          <div class="bb-login-form-wrap">
            <div class="bb-login-mobile-brand">
              <span class="bb-login-brand-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
              </span>
              <span class="bb-login-brand-text">Speak<span>Data</span></span>
            </div>
            <h1 class="bb-login-heading">Owner Report Setup</h1>
            <p class="bb-login-sub">Choose where to send your daily sales report.</p>
            <form id="bb-setup-form" novalidate>
              <div class="bb-form-group">
                <span class="bb-label">Send Report By</span>
                <div class="bb-radio-group">
                  <label class="bb-radio-card selected" id="bb-channel-email-label">
                    <input type="radio" name="bb-report-channel" value="email" checked />
                    <span>Email</span>
                  </label>
                  <label class="bb-radio-card" id="bb-channel-whatsapp-label">
                    <input type="radio" name="bb-report-channel" value="whatsapp" />
                    <span>WhatsApp</span>
                  </label>
                </div>
              </div>
              <div class="bb-form-group">
                <label class="bb-label" id="bb-contact-label" for="bb-contact-input">Owner Email</label>
                <input
                  id="bb-contact-input"
                  class="bb-input"
                  type="email"
                  placeholder="owner@example.com"
                  required
                />
              </div>
              <div class="bb-form-group">
                <label class="bb-label" for="bb-report-time">Daily Report Time</label>
                <input
                  id="bb-report-time"
                  class="bb-input"
                  type="time"
                  value="21:00"
                  required
                />
              </div>
              <div id="bb-setup-error" class="bb-error-text" role="alert"></div>
              <button type="submit" class="bb-btn bb-btn-primary bb-btn-full bb-login-submit">Save Setup</button>
            </form>
          </div>
        </div>
      </div>
    `;

    const form = container.querySelector('#bb-setup-form');
    const radios = container.querySelectorAll('input[name="bb-report-channel"]');
    const emailCard = container.querySelector('#bb-channel-email-label');
    const whatsappCard = container.querySelector('#bb-channel-whatsapp-label');
    const contactLabel = container.querySelector('#bb-contact-label');
    const contactInput = container.querySelector('#bb-contact-input');
    const timeInput = container.querySelector('#bb-report-time');
    const errorEl = container.querySelector('#bb-setup-error');

    const getChannel = () => {
      const checked = container.querySelector('input[name="bb-report-channel"]:checked');
      return checked ? checked.value : 'email';
    };

    const updateChannelUI = () => {
      const channel = getChannel();
      errorEl.textContent = '';
      if (channel === 'whatsapp') {
        emailCard.classList.remove('selected');
        whatsappCard.classList.add('selected');
        contactLabel.textContent = 'Owner WhatsApp Number';
        contactInput.type = 'tel';
        contactInput.placeholder = '10-digit WhatsApp number';
      } else {
        whatsappCard.classList.remove('selected');
        emailCard.classList.add('selected');
        contactLabel.textContent = 'Owner Email';
        contactInput.type = 'email';
        contactInput.placeholder = 'owner@example.com';
      }
    };

    radios.forEach((radio) => {
      radio.addEventListener('change', updateChannelUI);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      errorEl.textContent = '';

      const channel = getChannel();
      const contact = contactInput.value.trim();
      const reportTime = timeInput.value.trim();

      if (channel === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
          errorEl.textContent = 'Please enter a valid email address.';
          contactInput.focus();
          return;
        }
      } else {
        const digits = contact.replace(/\D/g, '');
        if (digits.length < 10) {
          errorEl.textContent = 'Please enter a valid 10-digit WhatsApp number.';
          contactInput.focus();
          return;
        }
      }

      if (!reportTime) {
        errorEl.textContent = 'Please pick a daily report time.';
        timeInput.focus();
        return;
      }

      if (typeof onSave === 'function') {
        onSave({
          email: channel === 'email' ? contact : '',
          whatsapp: channel === 'whatsapp' ? contact : '',
          reportTime
        });
      }
    });
  }

  showConfirmation(parsedSale, onConfirm, onEdit) {
    this._injectStyles();
    const card = this._getEl('confirmation-card');
    if (!card) {
      return;
    }

    const sale = parsedSale || {};
    const qty = sale.quantity ?? 1;
    const item = sale.item || 'Item';
    const price = sale.pricePerUnit ?? 0;
    const total = sale.total ?? (Number(qty) * Number(price) || 0);
    const customer = sale.customer || 'Walk-in customer';
    const status = sale.paymentStatus === 'pending' ? 'pending' : 'paid';
    const statusLabel = status === 'pending' ? 'pending' : 'done';

    const summaryText =
      `${qty} ${item}, ${this.formatCurrency(price)} each, ` +
      `total ${this.formatCurrency(total)}, to ${customer}, payment ${statusLabel}. Save?`;
    const transcriptText = sale.narration || sale.transcript || '';

    card.className = 'bb-confirm-sheet';
    card.innerHTML = `
      ${transcriptText ? `<div class="bb-confirm-transcript" style="font-size:14px; color:var(--color-muted, #3f3f46); background:var(--color-surface-subtle, #F1F5F9); padding:8px 12px; border-radius:10px; margin-bottom:10px;"><strong>Heard:</strong> "${this._escapeHtml(transcriptText)}"</div>` : ''}
      <p class="bb-confirm-summary">${this._escapeHtml(summaryText)}</p>
      <div class="bb-field-chips">
        <button type="button" class="bb-chip-btn" data-field="item">Edit Item</button>
        <button type="button" class="bb-chip-btn" data-field="quantity">Edit Qty</button>
        <button type="button" class="bb-chip-btn" data-field="pricePerUnit">Edit Price</button>
        <button type="button" class="bb-chip-btn" data-field="customer">Edit Customer</button>
        <button type="button" class="bb-chip-btn" data-field="paymentStatus">Edit Payment</button>
      </div>
      <div class="bb-confirm-actions">
        <button type="button" id="bb-confirm-save-btn" class="bb-btn bb-btn-success">✓ Save</button>
        <button type="button" id="bb-confirm-edit-btn" class="bb-btn bb-btn-warning">✎ Edit</button>
      </div>
    `;

    const closeCard = () => {
      card.classList.remove('bb-open');
      this._hideElement(card);
    };

    const saveBtn = card.querySelector('#bb-confirm-save-btn');
    const editBtn = card.querySelector('#bb-confirm-edit-btn');
    const chipBtns = card.querySelectorAll('.bb-chip-btn');

    saveBtn.addEventListener('click', () => {
      closeCard();
      if (typeof onConfirm === 'function') {
        onConfirm();
      }
    });

    editBtn.addEventListener('click', () => {
      closeCard();
      if (typeof onEdit === 'function') {
        onEdit();
      }
    });

    chipBtns.forEach((chip) => {
      chip.addEventListener('click', () => {
        const field = chip.getAttribute('data-field');
        closeCard();
        if (typeof onEdit === 'function') {
          onEdit(field);
        }
      });
    });

    this._showElement(card, 'block');
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        card.classList.add('bb-open');
      });
    } else {
      card.classList.add('bb-open');
    }
  }

  showToast(message, type = 'info') {
    this._injectStyles();
    const toast = this._getEl('toast');
    if (!toast) {
      return;
    }

    const allowedTypes = ['success', 'error', 'info', 'offline'];
    const toastType = allowedTypes.includes(type) ? type : 'info';

    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
    }

    toast.textContent = String(message ?? '');
    toast.className = `bb-toast bb-toast-${toastType}`;
    toast.setAttribute('role', 'status');
    this._showElement(toast, 'block');

    const duration = toastType === 'error' || toastType === 'offline' ? 4000 : 3000;
    this._toastTimer = setTimeout(() => {
      this._hideElement(toast);
      this._toastTimer = null;
    }, duration);
  }

  updateSalesList(sales) {
    this._injectStyles();
    const listEl = this._getEl('sales-list');
    if (!listEl) {
      return;
    }

    if (!Array.isArray(sales) || sales.length === 0) {
      listEl.innerHTML = '<div class="bb-empty-state">No sales yet</div>';
      return;
    }

    const sorted = [...sales].sort((a, b) => {
      const timeA = a && a.timestamp ? Date.parse(a.timestamp) : NaN;
      const timeB = b && b.timestamp ? Date.parse(b.timestamp) : NaN;
      if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
        return timeB - timeA;
      }
      return (Number(b && b.serialNo) || 0) - (Number(a && a.serialNo) || 0);
    });

    listEl.innerHTML = sorted
      .map((entry, index) => {
        const serial = entry.serialNo ?? (sorted.length - index);
        const item = this._escapeHtml(entry.item || 'Item');
        const qty = this.formatNumber(entry.quantity ?? 0);
        const total = this.formatCurrency(entry.total ?? 0);
        const customer = this._escapeHtml(entry.customer || 'Walk-in');
        const status = entry.paymentStatus === 'pending' ? 'pending' : 'paid';
        const statusLabel = status === 'pending' ? 'Pending' : 'Done';
        const editedBadge = entry.edited ? '<span class="bb-badge bb-badge-edited">edited</span>' : '';

        return `
          <div class="bb-sale-row" data-id="${this._escapeHtml(entry.id || '')}">
            <div class="bb-sale-main">
              <div class="bb-sale-title">#${this._escapeHtml(serial)} · ${item}${editedBadge}</div>
              <div class="bb-sale-meta">Qty: ${qty} · Customer: ${customer}</div>
            </div>
            <div class="bb-sale-right">
              <div class="bb-sale-total">${total}</div>
              <span class="bb-badge bb-badge-${status}">${statusLabel}</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  updateGrandTotal(total, count) {
    const el = this._getEl('grand-total');
    if (el) {
      el.textContent = this.formatCurrency(total ?? 0);
    }
    if (typeof count === 'number') {
      const countEl = this._getEl('sales-count');
      if (countEl) {
        countEl.textContent = String(count);
      }
    }
  }

  showWaveform(canvas, analyserData) {
    const target = canvas || this._getEl('waveform-canvas');
    if (!target || typeof target.getContext !== 'function') {
      return;
    }

    const ctx = target.getContext('2d');
    if (!ctx) {
      return;
    }

    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const cssW = target.clientWidth || target.width || 320;
    const cssH = target.clientHeight || target.height || 72;
    if (target.width !== Math.round(cssW * dpr) || target.height !== Math.round(cssH * dpr)) {
      target.width = Math.round(cssW * dpr);
      target.height = Math.round(cssH * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    if (!analyserData || !analyserData.length) {
      this._waveAmp = 0;
      ctx.restore();
      return;
    }

    // Compute overall RMS / average energy from analyserData
    const isFloat = typeof Float32Array !== 'undefined' && analyserData instanceof Float32Array;
    let sum = 0;
    for (let i = 0; i < analyserData.length; i++) {
      const raw = analyserData[i];
      const norm = isFloat ? Math.abs(raw) : Number(raw) / 255;
      if (Number.isFinite(norm)) sum += Math.min(1, Math.max(0, norm));
    }
    const rawEnergy = sum / analyserData.length;
    const targetAmp = Math.min(1, Math.max(0.08, rawEnergy * 2.4));
    this._waveAmp = this._waveAmp == null ? targetAmp : this._waveAmp * 0.72 + targetAmp * 0.28;
    this._wavePhase = (this._wavePhase || 0) + 0.14 + this._waveAmp * 0.12;

    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark-theme');
    const barRgb = isDark ? '255, 255, 255' : '0, 0, 0';
    const midY = cssH / 2;
    const maxHalfH = (cssH / 2) - 6;

    // Wispr Flow-style black-and-white vertical waving bars
    const barCount = 29;
    const barWidth = 3.5;
    const gap = 5.5;
    const totalW = barCount * barWidth + (barCount - 1) * gap;
    const startX = (cssW - totalW) / 2;

    for (let i = 0; i < barCount; i++) {
      const t = i / (barCount - 1);
      const envelope = Math.pow(Math.sin(Math.PI * t), 1.3);
      const wave = 0.5 + 0.5 * Math.sin(this._wavePhase * 1.35 + i * 0.55);
      const barH = Math.max(4, (4 + maxHalfH * 2 * this._waveAmp * (0.35 + 0.65 * wave)) * envelope);
      const x = startX + i * (barWidth + gap);
      const y = midY - barH / 2;
      const alpha = 0.35 + 0.65 * envelope;

      ctx.fillStyle = `rgba(${barRgb}, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, barWidth, barH, 2);
      } else {
        ctx.rect(x, y, barWidth, barH);
      }
      ctx.fill();
    }

    ctx.restore();
  }

  _showDeleteConfirmModal(entry, onConfirmDelete) {
    const existing = document.getElementById('bb-delete-confirm-modal');
    if (existing) {
      existing.remove();
    }

    const modal = document.createElement('div');
    modal.id = 'bb-delete-confirm-modal';
    modal.className = 'bb-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const serial = this._escapeHtml(entry.serialNo ?? '');
    const item = this._escapeHtml(entry.item || 'this sale');
    const total = this.formatCurrency(entry.total ?? 0);

    modal.innerHTML = `
      <div class="bb-modal-box">
        <h2 class="bb-modal-title">Delete Sale?</h2>
        <p style="font-size:18px; color:#27272a; margin:0 0 18px 0;">
          Delete #${serial} (${item}, ${total})?
        </p>
        <div class="bb-modal-actions">
          <button type="button" id="bb-del-cancel" class="bb-btn bb-btn-secondary">Cancel</button>
          <button type="button" id="bb-del-confirm" class="bb-btn bb-btn-danger">Delete</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const cancelBtn = modal.querySelector('#bb-del-cancel');
    const confirmBtn = modal.querySelector('#bb-del-confirm');

    const close = () => modal.remove();

    cancelBtn.addEventListener('click', close);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        close();
      }
    });
    confirmBtn.addEventListener('click', () => {
      close();
      onConfirmDelete();
    });
  }

  showEditTable(sales, callbacks) {
    this._injectStyles();
    const container = this._getEl('edit-table');
    if (!container) {
      return;
    }

    const list = Array.isArray(sales) ? sales : [];
    const cb = callbacks || {};
    this._lastSales = list;
    this._lastCallbacks = cb;

    const grandTotal = list.reduce((sum, entry) => sum + (Number(entry && entry.total) || 0), 0);

    const rowsHtml = list.length === 0
      ? '<tr><td colspan="11" class="bb-empty-state">No sales yet</td></tr>'
      : list
          .map((entry, idx) => {
            const serial = entry.serialNo ?? (idx + 1);
            const dt = entry.timestamp ? new Date(entry.timestamp) : new Date();
            const dateLabel = Number.isNaN(dt.getTime())
              ? ''
              : dt.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
            const rawItem = entry.item || '';
            const item = this._escapeHtml(rawItem);
            const qty = entry.quantity ?? 0;
            const price = entry.pricePerUnit ?? 0;
            const total = entry.total ?? 0;
            const rawCustomer = entry.customer || 'Walk-in';
            const customer = this._escapeHtml(rawCustomer);
            const payment = entry.paymentStatus === 'pending' ? 'pending' : 'paid';
            const soldBy = this._escapeHtml(entry.soldBy || '');
            const rawNarration = String(entry.narration || '').trim();
            const narrationHtml = rawNarration
              ? `<div class="bb-narration-wrap" data-expanded="false">
                   <span class="bb-narration-text">${this._escapeHtml(rawNarration)}</span>
                   <button type="button" class="bb-narration-toggle" data-action="toggle-narration">Expand</button>
                 </div>`
              : '<span class="muted">—</span>';
            const editedBadge = entry.edited
              ? '<span class="bb-badge bb-badge-edited">edited</span>'
              : '';
            const rowId = this._escapeHtml(entry.id || '');

            return `
              <tr data-id="${rowId}">
                <td class="bb-date-td">${this._escapeHtml(dateLabel)}</td>
                <td>#${this._escapeHtml(serial)} ${editedBadge}</td>
                <td>
                  <button
                    type="button"
                    class="bb-editable-btn bb-editable-text"
                    data-action="edit-cell"
                    data-type="text"
                    data-id="${rowId}"
                    data-field="item"
                    data-raw="${item}"
                  >${item || 'Item'}</button>
                </td>
                <td>
                  <button
                    type="button"
                    class="bb-editable-btn"
                    data-action="edit-cell"
                    data-id="${rowId}"
                    data-field="quantity"
                    data-raw="${this._escapeHtml(qty)}"
                  >${this.formatNumber(qty)}</button>
                </td>
                <td>
                  <button
                    type="button"
                    class="bb-editable-btn"
                    data-action="edit-cell"
                    data-id="${rowId}"
                    data-field="pricePerUnit"
                    data-raw="${this._escapeHtml(price)}"
                  >${this.formatCurrency(price)}</button>
                </td>
                <td>
                  <button
                    type="button"
                    class="bb-editable-btn"
                    data-action="edit-cell"
                    data-id="${rowId}"
                    data-field="total"
                    data-raw="${this._escapeHtml(total)}"
                  >${this.formatCurrency(total)}</button>
                </td>
                <td>
                  <button
                    type="button"
                    class="bb-editable-btn bb-editable-text"
                    data-action="edit-cell"
                    data-type="text"
                    data-id="${rowId}"
                    data-field="customer"
                    data-raw="${customer}"
                  >${customer}</button>
                </td>
                <td>
                  <select
                    class="bb-payment-select bb-badge-${payment}"
                    data-action="edit-payment"
                    data-id="${rowId}"
                    aria-label="Payment status"
                  >
                    <option value="paid" ${payment === 'paid' ? 'selected' : ''}>Done</option>
                    <option value="pending" ${payment === 'pending' ? 'selected' : ''}>Pending</option>
                  </select>
                </td>
                <td>${soldBy}</td>
                <td class="bb-narration-td">${narrationHtml}</td>
                <td>
                  <button
                    type="button"
                    class="bb-btn bb-btn-danger bb-btn-sm"
                    data-action="delete-row"
                    data-id="${rowId}"
                  >Delete</button>
                </td>
              </tr>
            `;
          })
          .join('');

    const undoHiddenClass = this._hasUndoableAction ? '' : 'bb-hidden';

    container.innerHTML = `
      <div class="bb-table-wrap">
        <table class="bb-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>S.No.</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
              <th>Customer</th>
              <th>Payment</th>
              <th>Sold By</th>
              <th>Narration</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="5">Grand Total</td>
              <td colspan="6">${this.formatCurrency(grandTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div id="bb-undo-bar" class="bb-undo-bar ${undoHiddenClass}">
        <span style="font-size:17px; font-weight:600;">Change saved</span>
        <button type="button" id="bb-undo-btn" class="bb-btn bb-btn-warning bb-btn-sm">↺ Undo</button>
      </div>
    `;

    const undoBar = container.querySelector('#bb-undo-bar');
    const undoBtn = container.querySelector('#bb-undo-btn');

    const showUndoBar = () => {
      this._hasUndoableAction = true;
      if (undoBar) {
        undoBar.classList.remove('bb-hidden');
      }
    };

    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        this._hasUndoableAction = false;
        if (undoBar) {
          undoBar.classList.add('bb-hidden');
        }
        if (typeof cb.onUndo === 'function') {
          cb.onUndo();
        }
      });
    }

    container.querySelectorAll('[data-action="edit-cell"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const field = btn.getAttribute('data-field');
        const isText = btn.getAttribute('data-type') === 'text';
        const rawStr = btn.getAttribute('data-raw') || '';
        const rawValue = isText ? rawStr : Number(rawStr);
        const td = btn.parentElement;
        if (!td || td.querySelector('input')) {
          return;
        }

        const input = document.createElement('input');
        if (isText) {
          input.type = 'text';
          input.className = 'bb-cell-input bb-cell-input-text';
          input.value = rawStr;
        } else {
          input.type = 'number';
          input.step = 'any';
          input.min = '0';
          input.className = 'bb-cell-input';
          input.value = Number.isFinite(rawValue) ? String(rawValue) : '0';
        }

        let finished = false;
        const restoreButton = (newVal) => {
          if (isText) {
            const strVal = String(newVal ?? rawStr).trim() || rawStr;
            btn.setAttribute('data-raw', strVal);
            btn.textContent = strVal;
          } else {
            const val = Number.isFinite(newVal) ? newVal : rawValue;
            btn.setAttribute('data-raw', String(val));
            btn.textContent = field === 'quantity' ? this.formatNumber(val) : this.formatCurrency(val);
          }
          td.innerHTML = '';
          td.appendChild(btn);
        };

        const commit = () => {
          if (finished) {
            return;
          }
          finished = true;
          if (isText) {
            const nextStr = input.value.trim();
            if (!nextStr) {
              this.showToast('Value cannot be empty', 'error');
              restoreButton(rawStr);
              return;
            }
            if (nextStr !== rawStr) {
              showUndoBar();
              restoreButton(nextStr);
              if (typeof cb.onUpdate === 'function') {
                cb.onUpdate(id, field, nextStr);
              }
            } else {
              restoreButton(rawStr);
            }
            return;
          }

          const nextVal = Number(input.value);
          if (!Number.isFinite(nextVal) || nextVal < 0 || input.value.trim() === '') {
            this.showToast('Please enter a valid number', 'error');
            restoreButton(rawValue);
            return;
          }
          if (nextVal !== rawValue) {
            showUndoBar();
            restoreButton(nextVal);
            if (typeof cb.onUpdate === 'function') {
              cb.onUpdate(id, field, nextVal);
            }
          } else {
            restoreButton(rawValue);
          }
        };

        const cancel = () => {
          if (finished) {
            return;
          }
          finished = true;
          restoreButton(rawValue);
        };

        let cellTags = [];
        if (field === 'item') {
          cellTags = Array.isArray(cb.defaultProducts)
            ? cb.defaultProducts
            : (typeof window !== 'undefined' && window.SpeakData && Array.isArray(window.SpeakData.defaultProducts)
                ? window.SpeakData.defaultProducts
                : []);
        } else if (field === 'customer') {
          cellTags = Array.isArray(cb.defaultCustomers)
            ? cb.defaultCustomers
            : (typeof window !== 'undefined' && window.SpeakData && Array.isArray(window.SpeakData.defaultCustomers)
                ? window.SpeakData.defaultCustomers
                : []);
        }

        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
          }
        });
        input.addEventListener('blur', commit);

        td.innerHTML = '';
        if (cellTags.length > 0) {
          const picker = document.createElement('div');
          picker.className = 'bb-item-picker';

          const tagsWrap = document.createElement('div');
          tagsWrap.className = 'bb-item-picker-tags';
          cellTags.forEach((tag) => {
            const tagBtn = document.createElement('button');
            tagBtn.type = 'button';
            tagBtn.className = 'bb-item-tag-btn' + (tag.toLowerCase() === rawStr.toLowerCase() ? ' active' : '');
            tagBtn.textContent = tag;
            tagBtn.addEventListener('mousedown', (e) => {
              e.preventDefault();
            });
            tagBtn.addEventListener('click', () => {
              if (finished) return;
              finished = true;
              if (tag !== rawStr) {
                showUndoBar();
                restoreButton(tag);
                if (typeof cb.onUpdate === 'function') {
                  cb.onUpdate(id, field, tag);
                }
              } else {
                restoreButton(rawStr);
              }
            });
            tagsWrap.appendChild(tagBtn);
          });

          picker.appendChild(tagsWrap);
          picker.appendChild(input);
          td.appendChild(picker);
        } else {
          td.appendChild(input);
        }
        input.focus();
        input.select();
      });
    });

    container.querySelectorAll('[data-action="toggle-narration"]').forEach((tog) => {
      tog.addEventListener('click', () => {
        const wrap = tog.closest('.bb-narration-wrap');
        if (!wrap) return;
        const expanded = wrap.getAttribute('data-expanded') === 'true';
        wrap.setAttribute('data-expanded', expanded ? 'false' : 'true');
        tog.textContent = expanded ? 'Expand' : 'Hide';
      });
    });

    container.querySelectorAll('[data-action="edit-payment"]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const id = sel.getAttribute('data-id');
        const nextVal = sel.value === 'pending' ? 'pending' : 'paid';
        showUndoBar();
        if (typeof cb.onUpdate === 'function') {
          cb.onUpdate(id, 'paymentStatus', nextVal);
        }
      });
    });

    container.querySelectorAll('[data-action="delete-row"]').forEach((delBtn) => {
      delBtn.addEventListener('click', () => {
        const id = delBtn.getAttribute('data-id');
        const entry = list.find((item) => String(item.id) === String(id)) || { id };
        this._showDeleteConfirmModal(entry, () => {
          showUndoBar();
          if (typeof cb.onDelete === 'function') {
            cb.onDelete(id);
          }
        });
      });
    });
  }

  _stopQuestionMic() {
    const speech = this.speech || (typeof window !== 'undefined' && window.SpeakData && window.SpeakData.speech);
    if (speech && typeof speech.stopListening === 'function' && speech.isListening) {
      try {
        speech.stopListening();
      } catch (_err) {
        // Ignore cleanup errors
      }
    }
    if (this._activeRecognition) {
      try {
        this._activeRecognition.stop();
      } catch (_err) {
        // Ignore cleanup errors
      }
      this._activeRecognition = null;
    }
  }

  askQuestion(question, onAnswer) {
    this._injectStyles();
    let modal = this._getEl('question-modal');
    if (!modal && typeof document !== 'undefined' && document.body) {
      modal = document.createElement('div');
      modal.id = 'question-modal';
      document.body.appendChild(modal);
    }
    if (!modal) {
      return;
    }

    modal.className = 'bb-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="bb-modal-box">
        <h2 class="bb-modal-title">${this._escapeHtml(question || 'Please answer')}</h2>
        <form id="bb-question-form">
          <div class="bb-input-row">
            <input
              id="bb-question-input"
              class="bb-input"
              type="text"
              placeholder="Type your answer..."
              autocomplete="off"
            />
            <button
              type="button"
              id="bb-question-mic-btn"
              class="bb-btn bb-btn-primary"
              aria-label="Speak answer"
            >🎤</button>
          </div>
          <div class="bb-modal-actions">
            <button type="button" id="bb-question-cancel" class="bb-btn bb-btn-secondary">Cancel</button>
            <button type="submit" id="bb-question-submit" class="bb-btn bb-btn-success">Done</button>
          </div>
        </form>
      </div>
    `;

    this._showElement(modal, 'flex');

    const form = modal.querySelector('#bb-question-form');
    const input = modal.querySelector('#bb-question-input');
    const micBtn = modal.querySelector('#bb-question-mic-btn');
    const cancelBtn = modal.querySelector('#bb-question-cancel');

    const closeModal = () => {
      this._stopQuestionMic();
      this._hideElement(modal);
    };

    const submitAnswer = (value) => {
      const answer = String(value ?? '').trim();
      if (!answer) {
        this.showToast('Please enter or speak an answer', 'error');
        input.focus();
        return;
      }
      closeModal();
      if (typeof onAnswer === 'function') {
        onAnswer(answer);
      }
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitAnswer(input.value);
    });

    cancelBtn.addEventListener('click', closeModal);

    micBtn.addEventListener('click', () => {
      const speech = this.speech || (typeof window !== 'undefined' && window.SpeakData && window.SpeakData.speech);
      if (speech && typeof speech.startListening === 'function') {
        micBtn.textContent = '...';
        micBtn.disabled = true;
        speech.startListening(
          (transcript) => {
            micBtn.textContent = '🎤';
            micBtn.disabled = false;
            if (transcript) {
              input.value = transcript;
              submitAnswer(transcript);
            }
          },
          () => {
            micBtn.textContent = '🎤';
            micBtn.disabled = false;
            this.showToast('Could not hear. Please type your answer.', 'error');
            input.focus();
          }
        );
        return;
      }

      const SpeechRecognition =
        typeof window !== 'undefined' &&
        (window.SpeechRecognition || window.webkitSpeechRecognition);

      if (!SpeechRecognition) {
        this.showToast('Voice input not available. Please type.', 'info');
        input.focus();
        return;
      }

      this._stopQuestionMic();
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      this._activeRecognition = recognition;

      micBtn.textContent = '...';
      micBtn.disabled = true;

      recognition.onresult = (event) => {
        const transcript =
          event.results && event.results[0] && event.results[0][0]
            ? event.results[0][0].transcript
            : '';
        micBtn.textContent = '🎤';
        micBtn.disabled = false;
        this._activeRecognition = null;
        if (transcript) {
          input.value = transcript;
          submitAnswer(transcript);
        }
      };

      recognition.onerror = () => {
        micBtn.textContent = '🎤';
        micBtn.disabled = false;
        this._activeRecognition = null;
        this.showToast('Could not hear. Please type your answer.', 'error');
        input.focus();
      };

      recognition.onend = () => {
        micBtn.textContent = '🎤';
        micBtn.disabled = false;
        this._activeRecognition = null;
      };

      try {
        recognition.start();
      } catch (_err) {
        micBtn.textContent = '🎤';
        micBtn.disabled = false;
        this._activeRecognition = null;
        this.showToast('Voice input not available. Please type.', 'info');
        input.focus();
      }
    });

    input.focus();
  }
}

if (typeof window !== 'undefined') {
  window.SpeakDataUI = SpeakDataUI;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SpeakDataUI;
}
