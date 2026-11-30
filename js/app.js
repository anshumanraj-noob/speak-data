class SpeakDataApp {
  constructor() {
    this.storage = new window.SpeakDataStorage();
    this.speech = new window.SpeakDataSpeech();
    this.parser = new window.SpeakDataParser();
    this.report = new window.SpeakDataReport();
    this.ui = new window.SpeakDataUI({ speech: this.speech });

    this.currentUser = null;
    this.ownerConfig = null;
    this.todaySales = [];
    this.vocabulary = { items: [], customers: [] };
    this.defaultProducts = ['Inverter Stand', 'Fridge Stand'];
    this.defaultCustomers = ['Nirmal Furniture', 'Ashok Furniture', 'Rahim Stores', 'Gupta Electronics'];
    this.editRange = 'today';
    this.editCustomDate = this.storage._getTodayKey();
    this.editSearch = '';
    this.editPendingOnly = false;
    this.dashRange = 'today';
    this.dashCustomDate = this.storage._getTodayKey();
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    this._pendingSale = null;
    this._awaitingConfirmVoice = false;
    this._reportTimer = null;
    this._lastAutoReportDate = null;

    window.SpeakData = {
      currentUser: null,
      ownerConfig: null,
      todaySales: [],
      vocabulary: this.vocabulary,
      defaultProducts: this.defaultProducts,
      defaultCustomers: this.defaultCustomers,
      isOnline: this.isOnline,
      speech: this.speech
    };
  }

  async init() {
    await this.storage.init();
    this._registerServiceWorker();
    this._bindNetworkEvents();
    this._bindAppEvents();
    this._updateOfflineBanner();
    await this._applyStoredSettings();

    this.vocabulary = await this.storage.getVocabulary();
    window.SpeakData.vocabulary = this.vocabulary;

    const savedUser = await this.storage.getUser();
    const savedOwner = await this.storage.getOwnerConfig();
    this.ownerConfig = savedOwner;
    window.SpeakData.ownerConfig = savedOwner;

    const forceSetup =
      typeof window !== 'undefined' &&
      (new URLSearchParams(window.location.search).get('setup') === '1' || window.location.hash === '#setup');

    if (savedUser) {
      this.currentUser = savedUser;
      window.SpeakData.currentUser = savedUser;
    }

    if (forceSetup) {
      this._startSetupFlow();
    } else {
      await this._enterMainApp();
    }
  }

  _registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SYNC_SALES') {
          this._syncOfflineSales();
        }
      });
    }
  }

  _bindNetworkEvents() {
    window.addEventListener('online', async () => {
      this.isOnline = true;
      window.SpeakData.isOnline = true;
      this._updateOfflineBanner();
      await this._syncOfflineSales();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      window.SpeakData.isOnline = false;
      this._updateOfflineBanner();
      this.ui.showToast('Offline mode: sales will save on phone', 'offline');
    });
  }

  _updateOfflineBanner() {
    const banner = document.getElementById('offline-banner');
    if (!banner) return;
    if (this.isOnline) {
      banner.classList.add('hidden');
      banner.style.display = 'none';
    } else {
      banner.classList.remove('hidden');
      banner.style.display = 'block';
    }
  }

  async _syncOfflineSales() {
    const unsynced = await this.storage.getUnsyncedSales();
    if (unsynced.length === 0) return;

    const ids = unsynced.map((s) => s.id);
    await this.storage.markSynced(ids);
    await this._refreshSales();
    this.ui.showToast(`Synced ${unsynced.length} saved sale(s)`, 'success');
  }

  _startLoginFlow(onCancel) {
    this.ui.showLoginScreen(async (user) => {
      const displayName = user.name || `User ${String(user.phone).slice(-4)}`;
      const saved = { ...user, name: displayName };
      await this.storage.saveUser(saved);
      this.currentUser = saved;
      window.SpeakData.currentUser = saved;
      this.ui.showToast(`Signed in as ${displayName}`, 'success');

      const owner = await this.storage.getOwnerConfig();
      this.ownerConfig = owner;
      window.SpeakData.ownerConfig = owner;

      const forceSetup =
        typeof window !== 'undefined' &&
        (new URLSearchParams(window.location.search).get('setup') === '1' || window.location.hash === '#setup');

      if (forceSetup) {
        this._startSetupFlow();
      } else {
        await this._enterMainApp();
      }
    }, onCancel);
  }

  async _logout() {
    this.speech.stopListening();
    await this.storage.clearUser();
    this.currentUser = null;
    window.SpeakData.currentUser = null;
    this._updateAuthUI();
    this.ui.showToast('Logged out', 'info');
  }

  _updateAuthUI() {
    const user = this.currentUser;
    const loggedOutBar = document.getElementById('top-auth-logged-out');
    const userPill = document.getElementById('topbar-user-pill');
    const userAvatar = document.getElementById('topbar-user-avatar');
    const userName = document.getElementById('topbar-user-name');
    const sidebarLogout = document.getElementById('logout-btn');

    const accAvatar = document.getElementById('settings-account-avatar');
    const accName = document.getElementById('settings-account-name');
    const accPhone = document.getElementById('settings-account-phone');
    const settingsLoginBtn = document.getElementById('settings-login-btn');
    const settingsLogoutBtn = document.getElementById('settings-logout-btn');

    if (user) {
      const name = user.name || 'User';
      const initial = name.charAt(0).toUpperCase();
      if (loggedOutBar) loggedOutBar.classList.add('hidden');
      if (userPill) userPill.classList.remove('hidden');
      if (userAvatar) userAvatar.textContent = initial;
      if (userName) userName.textContent = name;
      if (sidebarLogout) sidebarLogout.classList.remove('hidden');

      if (accAvatar) accAvatar.textContent = initial;
      if (accName) accName.textContent = name;
      if (accPhone) accPhone.textContent = user.phone ? `${user.phone} · Remembered on this device` : 'Remembered on this device';
      if (settingsLoginBtn) settingsLoginBtn.classList.add('hidden');
      if (settingsLogoutBtn) settingsLogoutBtn.classList.remove('hidden');
    } else {
      if (loggedOutBar) loggedOutBar.classList.remove('hidden');
      if (userPill) userPill.classList.add('hidden');
      if (sidebarLogout) sidebarLogout.classList.add('hidden');

      if (accAvatar) accAvatar.textContent = '?';
      if (accName) accName.textContent = 'Not signed in';
      if (accPhone) accPhone.textContent = 'Sign in once to be remembered automatically';
      if (settingsLoginBtn) settingsLoginBtn.classList.remove('hidden');
      if (settingsLogoutBtn) settingsLogoutBtn.classList.add('hidden');
    }
  }

  _startSetupFlow() {
    this.ui.showSetupScreen(async (config) => {
      await this.storage.saveOwnerConfig(config);
      this.ownerConfig = config;
      window.SpeakData.ownerConfig = config;
      this.ui.showToast('Owner setup saved!', 'success');
      await this._enterMainApp();
    });
  }

  async _enterMainApp() {
    const greeting = document.getElementById('greeting');
    if (greeting) {
      greeting.textContent = "Tap the mic to speak. You're here to ready.";
    }

    this._updateAuthUI();
    this.ui.showScreen('mic-view');
    await this._refreshSales();
    this._startReportScheduler();
  }

  async _refreshSales() {
    const micDateEl = document.getElementById('mic-today-date');
    if (micDateEl) {
      micDateEl.textContent = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    }

    this.todaySales = await this.storage.getTodaySales();
    window.SpeakData.todaySales = this.todaySales;

    this.ui.updateSalesList(this.todaySales);
    const grandTotal = this.todaySales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
    this.ui.updateGrandTotal(grandTotal, this.todaySales.length);

    const editView = document.getElementById('edit-view');
    if (editView && editView.style.display !== 'none' && !editView.classList.contains('hidden')) {
      this._renderEditTable();
    }
  }

  _bindAppEvents() {
    const micBtn = document.getElementById('mic-btn');
    const navMic = document.getElementById('nav-mic');
    const navDashboard = document.getElementById('nav-dashboard');
    const navEdit = document.getElementById('nav-edit');
    const navSettings = document.getElementById('nav-settings');
    const sendReportBtn = document.getElementById('send-report-btn');
    const editSendReportBtn = document.getElementById('edit-send-report-btn');
    const dashboardSendReportBtn = document.getElementById('dashboard-send-report-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const editVoiceBtn = document.getElementById('edit-voice-btn');
    const demoBtn = document.getElementById('demo-transcript-btn');
    const demoInput = document.getElementById('demo-transcript-input');
    const settingsSaveBtn = document.getElementById('settings-save-btn');
    const darkThemeToggle = document.getElementById('dark-theme-toggle');
    const reportModalClose = document.getElementById('report-modal-close');
    const reportWhatsappBtn = document.getElementById('report-whatsapp-btn');
    const reportEmailBtn = document.getElementById('report-email-btn');
    const reportSaveBtn = document.getElementById('report-save-btn');

    if (micBtn) {
      micBtn.addEventListener('click', () => this._toggleMicListening());
    }

    if (editVoiceBtn) {
      editVoiceBtn.addEventListener('click', () => this._toggleMicListening());
    }

    if (navMic) {
      navMic.addEventListener('click', () => {
        this.ui.showScreen('mic-view');
        this._setActiveNav('nav-mic');
      });
    }

    if (navDashboard) {
      navDashboard.addEventListener('click', async () => {
        this.ui.showScreen('dashboard-view');
        this._setActiveNav('nav-dashboard');
        await this._refreshSales();
        this._renderDashboard();
      });
    }

    if (navEdit) {
      navEdit.addEventListener('click', async () => {
        this.ui.showScreen('edit-view');
        this._setActiveNav('nav-edit');
        await this._refreshSales();
        this._renderEditTable();
      });
    }

    if (navSettings) {
      navSettings.addEventListener('click', () => {
        this.ui.showScreen('settings-view');
        this._setActiveNav('nav-settings');
        this._populateSettingsForm();
      });
    }

    // All "Send Report" buttons open the same share modal
    [sendReportBtn, editSendReportBtn, dashboardSendReportBtn].forEach((btn) => {
      if (btn) btn.addEventListener('click', () => this.showReportShareModal());
    });

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this._logout());
    }

    const topSignInBtn = document.getElementById('topbar-signin-btn');
    const topLogInBtn = document.getElementById('topbar-login-btn');
    const topUserPill = document.getElementById('topbar-user-pill');
    const settingsLoginBtn = document.getElementById('settings-login-btn');
    const settingsLogoutBtn = document.getElementById('settings-logout-btn');

    [topSignInBtn, topLogInBtn, settingsLoginBtn].forEach((btn) => {
      if (btn) {
        btn.addEventListener('click', () => {
          this.speech.stopListening();
          this._startLoginFlow(() => this._enterMainApp());
        });
      }
    });

    if (topUserPill) {
      topUserPill.addEventListener('click', () => {
        this.ui.showScreen('settings-view');
        this._setActiveNav('nav-settings');
        this._populateSettingsForm();
      });
    }

    if (settingsLogoutBtn) {
      settingsLogoutBtn.addEventListener('click', () => this._logout());
    }

    if (demoBtn && demoInput) {
      demoBtn.addEventListener('click', () => {
        const text = demoInput.value.trim();
        if (text) {
          demoInput.value = '';
          this._handleTranscript(text, 0.95);
        }
      });
      demoInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          demoBtn.click();
        }
      });
    }

    // Settings: dark theme & mute voice toggles (live preview)
    const topbarThemeBtn = document.getElementById('topbar-theme-btn');
    const moonSvg = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    const sunSvg = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
    const syncThemeIcon = () => {
      if (!topbarThemeBtn) return;
      const isDark = document.documentElement.classList.contains('dark-theme');
      topbarThemeBtn.innerHTML = isDark ? sunSvg : moonSvg;
    };
    syncThemeIcon();

    if (topbarThemeBtn) {
      topbarThemeBtn.addEventListener('click', async () => {
        const nextDark = !document.documentElement.classList.contains('dark-theme');
        document.documentElement.classList.toggle('dark-theme', nextDark);
        if (darkThemeToggle) darkThemeToggle.checked = nextDark;
        syncThemeIcon();
        try {
          const settings = await this.storage.getSettings();
          settings.darkTheme = nextDark;
          await this.storage.saveSettings(settings);
        } catch (_e) { /* ignore */ }
      });
    }

    if (darkThemeToggle) {
      darkThemeToggle.addEventListener('change', () => {
        document.documentElement.classList.toggle('dark-theme', darkThemeToggle.checked);
        syncThemeIcon();
      });
    }
    const textScaleSlider = document.getElementById('settings-text-scale');
    if (textScaleSlider) {
      textScaleSlider.addEventListener('input', () => {
        const val = Number(textScaleSlider.value) || 1;
        this._applyTextScale(val);
      });
    }

    // Settings: save
    if (settingsSaveBtn) {
      settingsSaveBtn.addEventListener('click', () => this._saveSettings());
    }

    const voiceProviderSelect = document.getElementById('settings-voice-provider');
    const voiceLangSelect = document.getElementById('settings-voice-language');
    const whisperModelSelect = document.getElementById('settings-whisper-model');
    const voicePromptInput = document.getElementById('settings-voice-prompt');
    const whisperKeyInput = document.getElementById('settings-whisper-key');
    if (voiceProviderSelect) {
      voiceProviderSelect.addEventListener('change', () => this._saveSettings());
    }
    if (voiceLangSelect) {
      voiceLangSelect.addEventListener('change', () => this._saveSettings());
    }
    if (whisperModelSelect) {
      whisperModelSelect.addEventListener('change', () => this._saveSettings());
    }
    if (voicePromptInput) {
      voicePromptInput.addEventListener('change', () => this._saveSettings());
    }
    if (whisperKeyInput) {
      whisperKeyInput.addEventListener('change', () => this._saveSettings());
    }

    const copyScriptBtn = document.getElementById('copy-apps-script-btn');
    if (copyScriptBtn) {
      copyScriptBtn.addEventListener('click', () => this._copyAppsScriptCode());
    }

    const addProductBtn = document.getElementById('settings-add-product-btn');
    const productInput = document.getElementById('settings-product-input');
    if (addProductBtn && productInput) {
      const handleAddProduct = () => {
        const val = productInput.value.trim();
        if (!val) return;
        if (!this.defaultProducts.some((p) => p.toLowerCase() === val.toLowerCase())) {
          this.defaultProducts.push(val);
          window.SpeakData.defaultProducts = this.defaultProducts;
          this._renderProductTags();
          this._persistDefaultProducts();
        }
        productInput.value = '';
        productInput.focus();
      };
      addProductBtn.addEventListener('click', handleAddProduct);
      productInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddProduct();
        }
      });
    }

    const addCustomerBtn = document.getElementById('settings-add-customer-btn');
    const customerInput = document.getElementById('settings-customer-input');
    if (addCustomerBtn && customerInput) {
      const handleAddCustomer = () => {
        const val = customerInput.value.trim();
        if (!val) return;
        if (!this.defaultCustomers.some((c) => c.toLowerCase() === val.toLowerCase())) {
          this.defaultCustomers.push(val);
          window.SpeakData.defaultCustomers = this.defaultCustomers;
          this._renderCustomerTags();
          this._persistDefaultCustomers();
        }
        customerInput.value = '';
        customerInput.focus();
      };
      addCustomerBtn.addEventListener('click', handleAddCustomer);
      customerInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddCustomer();
        }
      });
    }

    // Edit & Dashboard history / calendar / search / pending filters
    const editRangeEl = document.getElementById('edit-range-filter');
    const editDateEl = document.getElementById('edit-date-picker');
    const editSearchEl = document.getElementById('edit-search-input');
    const editPendingEl = document.getElementById('edit-pending-filter');
    const dashRangeEl = document.getElementById('dash-range-filter');
    const dashDateEl = document.getElementById('dash-date-picker');

    if (editDateEl) {
      editDateEl.value = this.editCustomDate;
      editDateEl.addEventListener('change', () => {
        if (!editDateEl.value) return;
        this.editCustomDate = editDateEl.value;
        this.editRange = 'date';
        if (editRangeEl) editRangeEl.value = 'date';
        this._renderEditTable();
      });
    }
    if (editRangeEl) {
      editRangeEl.addEventListener('change', () => {
        this.editRange = editRangeEl.value || 'today';
        if (this.editRange === 'today' && editDateEl) {
          this.editCustomDate = this.storage._getTodayKey();
          editDateEl.value = this.editCustomDate;
        }
        this._renderEditTable();
      });
    }
    if (editSearchEl) {
      editSearchEl.addEventListener('input', () => {
        this.editSearch = editSearchEl.value.trim().toLowerCase();
        this._renderEditTable();
      });
    }
    if (editPendingEl) {
      editPendingEl.addEventListener('click', () => {
        this.editPendingOnly = !this.editPendingOnly;
        editPendingEl.classList.toggle('active', this.editPendingOnly);
        editPendingEl.setAttribute('aria-pressed', String(this.editPendingOnly));
        this._renderEditTable();
      });
    }
    if (dashDateEl) {
      dashDateEl.value = this.dashCustomDate;
      dashDateEl.addEventListener('change', () => {
        if (!dashDateEl.value) return;
        this.dashCustomDate = dashDateEl.value;
        this.dashRange = 'date';
        if (dashRangeEl) dashRangeEl.value = 'date';
        this._renderDashboard();
      });
    }
    if (dashRangeEl) {
      dashRangeEl.addEventListener('change', () => {
        this.dashRange = dashRangeEl.value || 'today';
        if (this.dashRange === 'today' && dashDateEl) {
          this.dashCustomDate = this.storage._getTodayKey();
          dashDateEl.value = this.dashCustomDate;
        }
        this._renderDashboard();
      });
    }

    // Report share modal controls
    if (reportModalClose) {
      reportModalClose.addEventListener('click', () => this._hideReportModal());
    }

    if (reportWhatsappBtn) {
      reportWhatsappBtn.addEventListener('click', () => this._shareReportViaWhatsApp());
    }

    if (reportEmailBtn) {
      reportEmailBtn.addEventListener('click', () => this._shareReportViaEmail());
    }

    if (reportSaveBtn) {
      reportSaveBtn.addEventListener('click', () => this._saveReportLocally());
    }

    // Close modal on backdrop click
    const reportModal = document.getElementById('report-share-modal');
    if (reportModal) {
      reportModal.addEventListener('click', (e) => {
        if (e.target === reportModal) this._hideReportModal();
      });
    }
  }

  _setMicUIState(listening, statusText) {
    const micBtn = document.getElementById('mic-btn');
    const statusEl = document.getElementById('mic-status');
    if (micBtn) {
      micBtn.classList.toggle('recording', Boolean(listening));
    }
    if (statusEl && statusText) {
      statusEl.textContent = statusText;
    }
  }

  _toggleMicListening() {
    if (this.speech.isListening) {
      const isWhisper = this.speech.isWhisperActive();
      this.speech.stopListening();
      this._setMicUIState(false, isWhisper ? 'Transcribing with Whisper AI...' : 'Tap to speak');
      return;
    }
    this._startMainListening();
  }

  _startMainListening() {
    const canvas = document.getElementById('waveform-canvas');
    const isWhisper = this.speech.isWhisperActive();
    this._setMicUIState(true, isWhisper ? 'Recording... Tap mic to stop' : 'Listening...');

    this.speech.startListening(
      (transcript, confidence) => {
        this._setMicUIState(false, 'Tap to speak');
        this.ui.showWaveform(canvas, []);
        this._handleTranscript(transcript, confidence);
      },
      async (errMsg) => {
        this._setMicUIState(false, 'Tap to speak');
        this.ui.showWaveform(canvas, []);
        this.ui.showToast(errMsg || 'Could not start mic', 'error');
      },
      (waveformData) => {
        this.ui.showWaveform(canvas, waveformData);
      },
      (statusMsg) => {
        if (statusMsg) {
          this._setMicUIState(this.speech.isListening, statusMsg);
        }
      }
    );
  }

  async _handleTranscript(transcript, confidence = 0.9) {
    const clean = String(transcript || '').trim();
    if (!clean || confidence < 0.45) {
      await this.speech.speak("I couldn't hear that clearly, please say it again");
      this.ui.showToast("I couldn't hear that clearly, please say it again", 'error');
      this._startMainListening();
      return;
    }

    const transcriptEl = document.getElementById('transcript');
    if (transcriptEl) {
      transcriptEl.textContent = `Heard: "${clean}"`;
      transcriptEl.classList.remove('hidden');
      transcriptEl.style.display = 'block';
    }

    // Try AI smart parser first when Groq/OpenAI key is available
    const vocabForParse = {
      items: [...new Set([...(this.defaultProducts || []), ...((this.vocabulary && this.vocabulary.items) || [])])],
      customers: [...new Set([...(this.defaultCustomers || []), ...((this.vocabulary && this.vocabulary.customers) || [])])]
    };

    let parsed = null;
    if (this.speech && this.speech.isWhisperActive()) {
      this._setMicUIState(false, 'Understanding sale with AI...');
      const aiResult = await this.parser.parseWithAI(clean, vocabForParse, {
        apiKey: this.speech.whisperApiKey,
        provider: this.speech.voiceProvider,
        defaultProducts: this.defaultProducts,
        defaultCustomers: this.defaultCustomers
      });
      this._setMicUIState(false, 'Tap to speak');
      if (aiResult) {
        if (aiResult.isEditCommand) {
          await this._executeVoiceEditCommand(aiResult);
          return;
        }
        parsed = aiResult;
      }
    }

    if (!parsed) {
      // Check if it's a voice edit/delete command
      const editCmd = this.parser.parseEditCommand(clean);
      if (editCmd) {
        await this._executeVoiceEditCommand(editCmd);
        return;
      }

      // Parse as a new sale with local regex/vocabulary parser
      parsed = this.parser.parse(clean, vocabForParse);
    }

    parsed.narration = clean;

    await this._resolveMissingAndUnusual(parsed);
  }

  async _executeVoiceEditCommand(cmd) {
    const target = this.todaySales.find((s) => Number(s.serialNo) === Number(cmd.row));
    if (!target) {
      const msg = `Row ${cmd.row} not found.`;
      this.ui.showToast(msg, 'error');
      await this.speech.speak(msg);
      return;
    }

    if (cmd.type === 'delete') {
      await this.storage.deleteSale(target.id);
      await this._refreshSales();
      this.ui.showToast(`Deleted row ${cmd.row}`, 'info');
      await this.speech.speak(`Deleted row ${cmd.row}`);
      return;
    }

    if (cmd.type === 'edit') {
      const changes = { [cmd.field]: cmd.value, edited: true };
      if (cmd.field === 'quantity') {
        changes.total = Number(cmd.value) * (Number(target.pricePerUnit) || 0);
      } else if (cmd.field === 'pricePerUnit') {
        changes.total = (Number(target.quantity) || 0) * Number(cmd.value);
      }
      await this.storage.updateSale(target.id, changes);
      await this._refreshSales();
      this.ui.showToast(`Updated row ${cmd.row}`, 'success');
      await this.speech.speak(`Updated row ${cmd.row}`);
    }
  }

  _askShortQuestion(question) {
    return new Promise((resolve) => {
      this.speech.speak(question);
      this.ui.askQuestion(question, (answer) => {
        resolve(answer);
      });
    });
  }

  async _resolveMissingAndUnusual(parsed) {
    // 1. Check missing fields one short question at a time
    if (!parsed.item) {
      const ans = await this._askShortQuestion('What item was sold?');
      parsed.item = ans.trim();
    }

    if (!parsed.quantity || parsed.quantity <= 0) {
      const ans = await this._askShortQuestion('How many pieces?');
      const num = this.parser.normalizeNumber(ans);
      parsed.quantity = num > 0 ? num : Number(ans.replace(/[^\d.]/g, '')) || 1;
    }

    if (!parsed.pricePerUnit || parsed.pricePerUnit <= 0) {
      const ans = await this._askShortQuestion('What price per piece?');
      const num = this.parser.normalizeNumber(ans);
      parsed.pricePerUnit = num > 0 ? num : Number(ans.replace(/[^\d.]/g, '')) || 0;
    }

    if (!parsed.customer) {
      const ans = await this._askShortQuestion('Which customer?');
      parsed.customer = ans.trim() || 'Walk-in';
    }

    // 2. Check unusual numbers (e.g. price >= 10000 or quantity >= 500)
    if (parsed.pricePerUnit >= 10000) {
      const formatted = Number(parsed.pricePerUnit).toLocaleString('en-IN');
      const ans = await this._askShortQuestion(`Did you say ₹${formatted} per piece? Say yes or enter the right price.`);
      const lower = ans.toLowerCase();
      if (!/^(yes|haan|ha|ok|correct|ji)\b/.test(lower)) {
        const corrected = this.parser.normalizeNumber(ans);
        if (corrected > 0) {
          parsed.pricePerUnit = corrected;
        }
      }
    }

    parsed.total = (Number(parsed.quantity) || 0) * (Number(parsed.pricePerUnit) || 0);
    parsed.paymentStatus = parsed.paymentStatus === 'pending' ? 'pending' : 'paid';

    await this._showAndSpeakConfirmation(parsed);
  }

  async _showAndSpeakConfirmation(parsed) {
    this._pendingSale = parsed;

    this.ui.showConfirmation(
      parsed,
      () => this._confirmSavePendingSale(),
      (field) => this._editPendingField(field)
    );

    const priceStr = Number(parsed.pricePerUnit || 0).toLocaleString('en-IN');
    const totalStr = Number(parsed.total || 0).toLocaleString('en-IN');
    const spokenSummary =
      `${parsed.quantity} ${parsed.item}, ₹${priceStr} each, ` +
      `total ₹${totalStr}, to ${parsed.customer}, payment ${parsed.paymentStatus}. Save?`;

    await this.speech.speak(spokenSummary);
    this._listenForConfirmationVoice();
  }

  _listenForConfirmationVoice() {
    if (!this._pendingSale || !this.speech.SpeechRecognition) return;
    this._awaitingConfirmVoice = true;

    this.speech.startListening(
      async (transcript) => {
        if (!this._awaitingConfirmVoice || !this._pendingSale) return;
        this._awaitingConfirmVoice = false;
        const lower = String(transcript || '').toLowerCase().trim();

        if (/\b(yes|yeah|yep|haan|ha|ji|save|confirm|ok|thik|theek)\b/.test(lower)) {
          const card = document.getElementById('confirmation-card');
          if (card) {
            card.classList.remove('bb-open');
            this.ui._hideElement(card);
          }
          await this._confirmSavePendingSale();
        } else if (/\b(change|edit|badlo|galat|wrong|no|nahi)\b/.test(lower)) {
          const card = document.getElementById('confirmation-card');
          if (card) {
            card.classList.remove('bb-open');
            this.ui._hideElement(card);
          }
          await this._editPendingField();
        }
      },
      () => {
        this._awaitingConfirmVoice = false;
      }
    );
  }

  async _confirmSavePendingSale() {
    this._awaitingConfirmVoice = false;
    this.speech.stopListening();

    const parsed = this._pendingSale;
    if (!parsed) return;
    this._pendingSale = null;

    const nextSerial =
      this.todaySales.length > 0
        ? Math.max(...this.todaySales.map((s) => Number(s.serialNo) || 0)) + 1
        : 1;

    const entry = {
      serialNo: nextSerial,
      timestamp: new Date().toISOString(),
      item: parsed.item,
      quantity: Number(parsed.quantity) || 1,
      pricePerUnit: Number(parsed.pricePerUnit) || 0,
      total: Number(parsed.total) || 0,
      customer: parsed.customer || 'Walk-in',
      paymentStatus: parsed.paymentStatus === 'pending' ? 'pending' : 'paid',
      soldBy: (this.currentUser && this.currentUser.name) || 'Salesperson',
      narration: parsed.narration || '',
      edited: false,
      synced: this.isOnline
    };

    await this.storage.saveSale(entry);
    await this._learnVocabulary(entry.item, entry.customer);
    await this._refreshSales();

    if (this.isOnline) {
      this.ui.showToast('Sale saved! ✓', 'success');
    } else {
      this.ui.showToast('Saved on phone, will sync', 'offline');
    }
  }

  async _editPendingField(field) {
    this._awaitingConfirmVoice = false;
    this.speech.stopListening();

    const parsed = this._pendingSale;
    if (!parsed) return;

    let targetField = field;
    if (!targetField) {
      const which = await this._askShortQuestion('Which field to change? (item, quantity, price, customer, or payment)');
      const w = which.toLowerCase();
      if (w.includes('qty') || w.includes('quantity')) targetField = 'quantity';
      else if (w.includes('price') || w.includes('rate')) targetField = 'pricePerUnit';
      else if (w.includes('cust') || w.includes('party') || w.includes('name')) targetField = 'customer';
      else if (w.includes('pay') || w.includes('status')) targetField = 'paymentStatus';
      else targetField = 'item';
    }

    const prompts = {
      item: 'What is the item name?',
      quantity: 'What is the quantity?',
      pricePerUnit: 'What is the price per piece?',
      customer: 'What is the customer name?',
      paymentStatus: 'Is payment paid or pending?'
    };

    const newVal = await this._askShortQuestion(prompts[targetField] || 'Enter new value:');
    if (targetField === 'quantity' || targetField === 'pricePerUnit') {
      const num = this.parser.normalizeNumber(newVal);
      parsed[targetField] = num > 0 ? num : Number(newVal.replace(/[^\d.]/g, '')) || parsed[targetField];
      parsed.total = (Number(parsed.quantity) || 0) * (Number(parsed.pricePerUnit) || 0);
    } else if (targetField === 'paymentStatus') {
      parsed.paymentStatus = /pending|baki|udhar|credit/i.test(newVal) ? 'pending' : 'paid';
    } else {
      parsed[targetField] = newVal.trim();
    }

    await this._showAndSpeakConfirmation(parsed);
  }

  async _learnVocabulary(itemName, customerName) {
    let changed = false;
    if (itemName && !this.vocabulary.items.some((i) => i.toLowerCase() === itemName.toLowerCase())) {
      this.vocabulary.items.push(itemName);
      changed = true;
    }
    if (customerName && customerName !== 'Walk-in' && !this.vocabulary.customers.some((c) => c.toLowerCase() === customerName.toLowerCase())) {
      this.vocabulary.customers.push(customerName);
      changed = true;
    }
    if (changed) {
      this.vocabulary = await this.storage.saveVocabulary(this.vocabulary);
      window.SpeakData.vocabulary = this.vocabulary;
    }
  }

  async _renderEditTable() {
    const baseSales = await this.storage.getSalesByRange(this.editRange || 'today', this.editCustomDate);
    const filtered = baseSales.filter((s) => {
      if (this.editPendingOnly && s.paymentStatus !== 'pending') return false;
      if (this.editSearch) {
        const q = this.editSearch;
        const hay = `${s.item || ''} ${s.customer || ''} ${s.narration || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    this.ui.showEditTable(filtered, {
      defaultProducts: this.defaultProducts,
      defaultCustomers: this.defaultCustomers,
      onUpdate: async (id, field, value) => {
        const entry = await this.storage.getSaleById(id);
        if (!entry) return;

        const changes = { [field]: value, edited: true };
        if (field === 'quantity') {
          changes.total = Number(value) * (Number(entry.pricePerUnit) || 0);
        } else if (field === 'pricePerUnit') {
          changes.total = (Number(entry.quantity) || 0) * Number(value);
        }
        await this.storage.updateSale(id, changes);
        await this._refreshSales();
        this.ui.showToast('Row updated', 'success');
      },
      onDelete: async (id) => {
        await this.storage.deleteSale(id);
        await this._refreshSales();
        this.ui.showToast('Row deleted', 'info');
      },
      onUndo: async () => {
        const restored = await this.storage.undoLastAction();
        if (restored) {
          await this._refreshSales();
          this.ui.showToast('Restored last change', 'success');
        }
      }
    });
  }

  async handleSendReport() {
    const sales = await this.storage.getTodaySales();
    if (sales.length === 0) {
      this.ui.showToast('No sales to report yet', 'info');
      return;
    }
    this.showReportShareModal();
  }

  async showReportShareModal() {
    const sales = await this.storage.getTodaySales();
    if (sales.length === 0) {
      this.ui.showToast('No sales to report yet', 'info');
      return;
    }
    const modal = document.getElementById('report-share-modal');
    const subtitle = document.getElementById('report-modal-subtitle');
    if (subtitle) {
      const name = (this.currentUser && this.currentUser.name) || 'Salesperson';
      const dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
      subtitle.textContent = `${name} · ${dateStr} · ${sales.length} entries`;
    }
    if (modal) {
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
    }
  }

  _hideReportModal() {
    const modal = document.getElementById('report-share-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.style.display = 'none';
    }
  }

  async _getReportBlob() {
    const sales = await this.storage.getTodaySales();
    return { blob: this.report.generateExcel(sales, this.ownerConfig), sales };
  }

  async _shareReportViaWhatsApp() {
    this._hideReportModal();
    const sales = await this.storage.getTodaySales();
    const settings = await this.storage.getSettings();
    const ownerPhone = (settings && settings.defaultWhatsApp) || (this.ownerConfig && this.ownerConfig.whatsapp) || '';
    const soldByName = (this.currentUser && this.currentUser.name) || 'Salesperson';
    const res = await this.report.sendViaWhatsApp(null, ownerPhone, sales, soldByName);
    if (res && res.method === 'wa-link') {
      this.ui.showToast(
        res.phone ? 'WhatsApp opened with sales table' : 'WhatsApp opened — choose contact to send',
        'success'
      );
    }
  }

  async _shareReportViaEmail() {
    this._hideReportModal();
    const settings = await this.storage.getSettings();
    const ownerEmail = (settings && settings.defaultEmail) || (this.ownerConfig && this.ownerConfig.email) || '';
    const gmailScriptUrl = (settings && settings.gmailScriptUrl) || '';
    const soldByName = (this.currentUser && this.currentUser.name) || 'Salesperson';
    let blob = null;
    let sales;
    if (gmailScriptUrl && ownerEmail) {
      ({ blob, sales } = await this._getReportBlob());
    } else {
      sales = await this.storage.getTodaySales();
    }
    const res = await this.report.sendViaEmail(blob, ownerEmail, sales, soldByName, gmailScriptUrl);
    if (res && res.method === 'apps-script') {
      this.ui.showToast(`Excel sent to ${ownerEmail} via Gmail!`, 'success');
    } else if (res && res.method === 'gmail-web') {
      this.ui.showToast('Gmail opened with sales table (also copied)', 'success');
    } else if (res && res.method === 'mailto') {
      this.ui.showToast('Email app opened with sales table', 'success');
    }
  }

  async _saveReportLocally() {
    this._hideReportModal();
    const { blob, sales } = await this._getReportBlob();
    const soldByName = (this.currentUser && this.currentUser.name) || 'Salesperson';
    const filename = this.report.downloadExcel(blob, soldByName);
    this.ui.showToast(`Saved: ${filename} 💾`, 'success');
  }

  _setActiveNav(id) {
    document.querySelectorAll('.nav-btn').forEach((btn) => btn.classList.remove('active'));
    const active = document.getElementById(id);
    if (active) active.classList.add('active');
  }

  async _renderDashboard() {
    const container = document.getElementById('dashboard-content');
    if (!container) return;
    const range = this.dashRange || 'today';
    const sales = await this.storage.getSalesByRange(range, this.dashCustomDate);
    const summary = this.report.formatSummary(sales);
    const formatINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    const rangeLabel =
      range === 'date' && this.dashCustomDate
        ? `on ${this.dashCustomDate.split('-').reverse().join('/')}`
        : ({ today: 'today', yesterday: 'yesterday', week: 'in last 7 days', all: 'all time' }[range] || 'today');

    const paidPct = summary.grandTotal > 0 ? Math.round((summary.totalPaid / summary.grandTotal) * 100) : 0;
    const pendingPct = 100 - paidPct;

    const topItems = Object.entries(summary.byItem)
      .sort((a, b) => b[1].totalAmount - a[1].totalAmount)
      .slice(0, 5);
    const topCustomers = Object.entries(summary.byCustomer)
      .sort((a, b) => b[1].totalAmount - a[1].totalAmount)
      .slice(0, 5);
    const pendingEntries = sales.filter((s) => s && s.paymentStatus === 'pending');

    container.innerHTML = `
      <div class="dash-cards">
        <div class="dash-card dash-card-primary">
          <div class="dash-card-top">
            <span class="dash-card-label">Grand Total</span>
            <span class="dash-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/></svg>
            </span>
          </div>
          <div class="dash-card-value">${formatINR(summary.grandTotal)}</div>
          <div class="dash-card-sub">${summary.saleCount} entries ${rangeLabel}</div>
        </div>
        <div class="dash-card dash-card-success">
          <div class="dash-card-top">
            <span class="dash-card-label">Collected</span>
            <span class="dash-card-icon dash-icon-success" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
          </div>
          <div class="dash-card-value">${formatINR(summary.totalPaid)}</div>
          <div class="dash-card-sub">${paidPct}% of total</div>
        </div>
        <div class="dash-card dash-card-warning">
          <div class="dash-card-top">
            <span class="dash-card-label">Pending</span>
            <span class="dash-card-icon dash-icon-warning" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </span>
          </div>
          <div class="dash-card-value">${formatINR(summary.totalPending)}</div>
          <div class="dash-card-sub">${pendingPct}% of total</div>
        </div>
      </div>

      <div class="dash-progress-bar-wrap">
        <div class="dash-progress-labels">
          <span>Collected ${paidPct}%</span><span>Pending ${pendingPct}%</span>
        </div>
        <div class="dash-progress-bar">
          <div class="dash-progress-fill dash-fill-paid" style="width:${paidPct}%"></div>
          <div class="dash-progress-fill dash-fill-pending" style="width:${pendingPct}%"></div>
        </div>
      </div>

      <div class="dash-sections-grid">
        ${pendingEntries.length > 0 ? `
        <div class="dash-section">
          <h3 class="dash-section-title">Pending Dues (${pendingEntries.length})</h3>
          ${pendingEntries.map((entry) => `
            <div class="dash-row">
              <div class="dash-row-info">
                <span class="dash-row-label">${this.ui._escapeHtml(entry.customer || 'Walk-in')}</span>
                <span class="dash-row-qty">${this.ui._escapeHtml(entry.item || 'Item')} × ${entry.quantity ?? 0}</span>
              </div>
              <span class="dash-row-amount">${formatINR(entry.total)}</span>
              <button type="button" class="dash-mark-done-btn" data-mark-done="${this.ui._escapeHtml(entry.id)}">Mark Done</button>
            </div>
          `).join('')}
        </div>` : ''}

        ${topItems.length > 0 ? `
        <div class="dash-section">
          <h3 class="dash-section-title">Top Items</h3>
          ${topItems.map(([item, s]) => `
            <div class="dash-row">
              <span class="dash-row-label">${this.ui._escapeHtml(item)}</span>
              <span class="dash-row-qty">${s.totalQty} pcs</span>
              <span class="dash-row-amount">${formatINR(s.totalAmount)}</span>
            </div>
          `).join('')}
        </div>` : ''}

        ${topCustomers.length > 0 ? `
        <div class="dash-section">
          <h3 class="dash-section-title">Top Customers</h3>
          ${topCustomers.map(([cust, s]) => `
            <div class="dash-row">
              <span class="dash-row-label">${this.ui._escapeHtml(cust)}</span>
              <span class="dash-row-status ${s.pending > 0 ? 'pending' : 'paid'}">${s.pending > 0 ? formatINR(s.pending) + ' due' : 'Done'}</span>
              <span class="dash-row-amount">${formatINR(s.totalAmount)}</span>
            </div>
          `).join('')}
        </div>` : ''}
      </div>

      ${sales.length === 0 ? `<p class="dash-empty">No sales ${rangeLabel}.</p>` : ''}
    `;

    container.querySelectorAll('[data-mark-done]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-mark-done');
        await this.storage.updateSale(id, { paymentStatus: 'paid', edited: true });
        await this._refreshSales();
        await this._renderDashboard();
        this.ui.showToast('Marked as Done ✓', 'success');
      });
    });
  }

  async _applyStoredSettings() {
    try {
      const settings = await this.storage.getSettings();
      const isDark = settings ? settings.darkTheme !== false : true;
      document.documentElement.classList.toggle('dark-theme', isDark);
      const darkThemeToggle = document.getElementById('dark-theme-toggle');
      if (darkThemeToggle) darkThemeToggle.checked = isDark;
      this._applyTextScale((settings && Number(settings.textScale)) || 1);
      const topbarThemeBtn = document.getElementById('topbar-theme-btn');
      if (topbarThemeBtn) {
        const isDark = document.documentElement.classList.contains('dark-theme');
        topbarThemeBtn.innerHTML = isDark
          ? '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
          : '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
      }
      if (settings) {
        this.defaultProducts = Array.isArray(settings.defaultProducts)
          ? settings.defaultProducts
          : ['Inverter Stand', 'Fridge Stand'];
        this.defaultCustomers = Array.isArray(settings.defaultCustomers)
          ? settings.defaultCustomers
          : ['Nirmal Furniture', 'Ashok Furniture', 'Rahim Stores', 'Gupta Electronics'];
        window.SpeakData.defaultProducts = this.defaultProducts;
        window.SpeakData.defaultCustomers = this.defaultCustomers;
        this.speech.configure({
          voiceProvider: settings.voiceProvider,
          voiceLanguage: settings.voiceLanguage || 'hinglish',
          whisperModel: settings.whisperModel || 'whisper-large-v3-turbo',
          voicePrompt: settings.voicePrompt || '',
          whisperApiKey: settings.whisperApiKey,
          defaultProducts: this.defaultProducts,
          defaultCustomers: this.defaultCustomers,
          muteVoice: Boolean(settings.muteVoice)
        });
      }
    } catch (_e) { /* ignore */ }
  }

  _renderProductTags() {
    const container = document.getElementById('settings-products-tags');
    if (!container) return;
    if (!Array.isArray(this.defaultProducts) || this.defaultProducts.length === 0) {
      container.innerHTML = '<span class="settings-desc">No default products yet. Add one below.</span>';
      return;
    }
    container.innerHTML = this.defaultProducts
      .map(
        (prod, idx) => `
          <span class="bb-tag-chip">
            <span>${this.ui._escapeHtml(prod)}</span>
            <button type="button" class="bb-tag-remove" data-idx="${idx}" aria-label="Remove ${this.ui._escapeHtml(prod)}">×</button>
          </span>
        `
      )
      .join('');

    container.querySelectorAll('.bb-tag-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-idx'));
        if (Number.isInteger(idx) && idx >= 0 && idx < this.defaultProducts.length) {
          this.defaultProducts.splice(idx, 1);
          window.SpeakData.defaultProducts = this.defaultProducts;
          this._renderProductTags();
          this._persistDefaultProducts();
        }
      });
    });
  }

  async _persistDefaultProducts() {
    try {
      const settings = await this.storage.getSettings();
      settings.defaultProducts = this.defaultProducts;
      await this.storage.saveSettings(settings);
      this.speech.configure({ defaultProducts: this.defaultProducts });
      this.ui.showToast('Products updated ✓', 'success');
    } catch (_e) { /* ignore */ }
  }

  _renderCustomerTags() {
    const container = document.getElementById('settings-customers-tags');
    if (!container) return;
    if (!Array.isArray(this.defaultCustomers) || this.defaultCustomers.length === 0) {
      container.innerHTML = '<span class="settings-desc">No default customers yet. Add one below.</span>';
      return;
    }
    container.innerHTML = this.defaultCustomers
      .map(
        (cust, idx) => `
          <span class="bb-tag-chip">
            <span>${this.ui._escapeHtml(cust)}</span>
            <button type="button" class="bb-tag-remove" data-cust-idx="${idx}" aria-label="Remove ${this.ui._escapeHtml(cust)}">×</button>
          </span>
        `
      )
      .join('');

    container.querySelectorAll('[data-cust-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cust-idx'));
        if (Number.isInteger(idx) && idx >= 0 && idx < this.defaultCustomers.length) {
          this.defaultCustomers.splice(idx, 1);
          window.SpeakData.defaultCustomers = this.defaultCustomers;
          this._renderCustomerTags();
          this._persistDefaultCustomers();
        }
      });
    });
  }

  async _persistDefaultCustomers() {
    try {
      const settings = await this.storage.getSettings();
      settings.defaultCustomers = this.defaultCustomers;
      await this.storage.saveSettings(settings);
      this.speech.configure({ defaultCustomers: this.defaultCustomers });
      this.ui.showToast('Customers updated ✓', 'success');
    } catch (_e) { /* ignore */ }
  }

  _applyTextScale(scale) {
    const num = Number(scale);
    const clean = Number.isFinite(num) && num >= 0.8 && num <= 1.25 ? num : 1;
    const isAuto = Math.abs(clean - 1) < 0.01;
    document.documentElement.setAttribute('data-text-size', isAuto ? 'auto' : 'custom');
    document.documentElement.style.setProperty('--user-text-scale', String(clean));
    const labelEl = document.getElementById('settings-text-size-label');
    if (labelEl) {
      labelEl.textContent = isAuto ? 'Auto' : `${Math.round(clean * 100)}%`;
    }
  }

  async _populateSettingsForm() {
    try {
      const settings = await this.storage.getSettings();
      const toggle = document.getElementById('dark-theme-toggle');
      const textScaleEl = document.getElementById('settings-text-scale');
      const waInput = document.getElementById('settings-whatsapp');
      const emailInput = document.getElementById('settings-email');
      const scriptInput = document.getElementById('settings-gmail-script');
      const providerSelect = document.getElementById('settings-voice-provider');
      const voiceLangSelect = document.getElementById('settings-voice-language');
      const whisperModelSelect = document.getElementById('settings-whisper-model');
      const voicePromptInput = document.getElementById('settings-voice-prompt');
      const whisperInput = document.getElementById('settings-whisper-key');
      if (toggle) toggle.checked = !!(settings && settings.darkTheme);
      const scaleVal = (settings && Number(settings.textScale)) || 1;
      if (textScaleEl) textScaleEl.value = String(scaleVal);
      this._applyTextScale(scaleVal);
      if (waInput) waInput.value = (settings && settings.defaultWhatsApp) || '';
      if (emailInput) emailInput.value = (settings && settings.defaultEmail) || '';
      if (scriptInput) scriptInput.value = (settings && settings.gmailScriptUrl) || '';
      if (providerSelect) providerSelect.value = (settings && settings.voiceProvider) || 'auto';
      if (voiceLangSelect) voiceLangSelect.value = (settings && settings.voiceLanguage) || 'hinglish';
      if (whisperModelSelect) whisperModelSelect.value = (settings && settings.whisperModel) || 'whisper-large-v3-turbo';
      if (voicePromptInput) voicePromptInput.value = (settings && settings.voicePrompt) || '';
      if (whisperInput) whisperInput.value = (settings && settings.whisperApiKey) || '';
      this.defaultProducts = Array.isArray(settings && settings.defaultProducts)
        ? settings.defaultProducts
        : ['Inverter Stand', 'Fridge Stand'];
      this.defaultCustomers = Array.isArray(settings && settings.defaultCustomers)
        ? settings.defaultCustomers
        : ['Nirmal Furniture', 'Ashok Furniture', 'Rahim Stores', 'Gupta Electronics'];
      window.SpeakData.defaultProducts = this.defaultProducts;
      window.SpeakData.defaultCustomers = this.defaultCustomers;
      this._renderProductTags();
      this._renderCustomerTags();
    } catch (_e) { /* ignore */ }
  }

  async _saveSettings() {
    const toggle = document.getElementById('dark-theme-toggle');
    const textScaleEl = document.getElementById('settings-text-scale');
    const waInput = document.getElementById('settings-whatsapp');
    const emailInput = document.getElementById('settings-email');
    const scriptInput = document.getElementById('settings-gmail-script');
    const providerSelect = document.getElementById('settings-voice-provider');
    const voiceLangSelect = document.getElementById('settings-voice-language');
    const whisperModelSelect = document.getElementById('settings-whisper-model');
    const voicePromptInput = document.getElementById('settings-voice-prompt');
    const whisperInput = document.getElementById('settings-whisper-key');
    const existing = await this.storage.getSettings();
    const scaleVal = textScaleEl ? Number(textScaleEl.value) || 1 : 1;
    const settings = {
      darkTheme: toggle ? toggle.checked : true,
      textScale: scaleVal,
      muteVoice: existing ? Boolean(existing.muteVoice) : true,
      defaultWhatsApp: waInput ? waInput.value.trim() : '',
      defaultEmail: emailInput ? emailInput.value.trim() : '',
      gmailScriptUrl: scriptInput ? scriptInput.value.trim() : '',
      voiceProvider: providerSelect ? providerSelect.value : 'auto',
      voiceLanguage: voiceLangSelect ? voiceLangSelect.value : 'hinglish',
      whisperModel: whisperModelSelect ? whisperModelSelect.value : 'whisper-large-v3-turbo',
      voicePrompt: voicePromptInput ? voicePromptInput.value.trim() : '',
      whisperApiKey: whisperInput ? whisperInput.value.trim() : '',
      defaultProducts: this.defaultProducts,
      defaultCustomers: this.defaultCustomers
    };
    await this.storage.saveSettings(settings);
    this.speech.configure({
      voiceProvider: settings.voiceProvider,
      voiceLanguage: settings.voiceLanguage,
      whisperModel: settings.whisperModel,
      voicePrompt: settings.voicePrompt,
      whisperApiKey: settings.whisperApiKey,
      defaultProducts: this.defaultProducts,
      defaultCustomers: this.defaultCustomers,
      muteVoice: settings.muteVoice
    });
    document.documentElement.classList.toggle('dark-theme', settings.darkTheme);
    this._applyTextScale(settings.textScale || 1);
    this.ui.showToast('Settings saved! ✓', 'success');
  }

  async _copyAppsScriptCode() {
    const code = [
      'function doPost(e) {',
      '  var data = JSON.parse(e.postData.contents);',
      '  var bytes = Utilities.base64Decode(data.xlsxBase64);',
      '  var blob = Utilities.newBlob(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", data.filename);',
      '  GmailApp.sendEmail(data.to, data.subject, data.body, { attachments: [blob] });',
      '  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);',
      '}'
    ].join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
        this.ui.showToast('Apps Script code copied! Paste at script.google.com', 'success');
        return;
      }
    } catch (_e) { /* fallback */ }
    this.ui.showToast('Copy failed — please allow clipboard access', 'error');
  }

  _startReportScheduler() {
    if (this._reportTimer) {
      clearInterval(this._reportTimer);
    }

    this._reportTimer = setInterval(async () => {
      if (!this.ownerConfig || !this.ownerConfig.reportTime) return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHM = `${hh}:${mm}`;
      const todayKey = now.toISOString().slice(0, 10);

      if (currentHM === this.ownerConfig.reportTime && this._lastAutoReportDate !== todayKey) {
        this._lastAutoReportDate = todayKey;
        const sales = await this.storage.getTodaySales();
        if (sales.length > 0) {
          await this.handleSendReport();
        }
      }
    }, 30000);
  }
}

if (typeof window !== 'undefined') {
  window.SpeakDataApp = SpeakDataApp;
  document.addEventListener('DOMContentLoaded', () => {
    const app = new SpeakDataApp();
    window.SpeakDataAppInstance = app;
    app.init();
  });
}
