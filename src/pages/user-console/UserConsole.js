/**
 * UserConsole Module
 * Complete user console with API keys, wallet, models, and billing
 */

import i18n from '../../lib/i18n.js';
import toast from '../../lib/toast.js';
import authService from '../../lib/auth.js';
import { createIcons, icons } from 'lucide';

class UserConsole {
  constructor() {
    this.currentTab = 'overview';
    this.apiKeys = [];
    this.billingRecords = [];
    this.chatMessages = [];
    this.models = [];
    this.init();
  }

  /**
   * Initialize user console
   */
  async init() {
    // Check user auth
    await authService.requireAuth();

    // Wait for i18n
    await i18n.init();

    // Initialize data
    this.initializeAPIKeys();
    this.initializeModels();
    this.initializeBillingRecords();

    // Setup event listeners
    this.setupEventListeners();

    // Setup tab navigation
    this.setupTabNavigation();

    // Render initial state
    this.renderAPIKeys();
    this.renderModels();
    this.renderBillingRecords();
    this.populateChatKeys();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    console.log('✓ UserConsole initialized');
  }

  /**
   * Initialize mock API keys
   */
  initializeAPIKeys() {
    this.apiKeys = [
      { id: 1, name: 'Production Key', key: 'sk-nex-prod-' + this.generateRandomKey(), budget: 500, used: 127.50, expires: '2025-12-31', active: true },
      { id: 2, name: 'Development Key', key: 'sk-nex-dev-' + this.generateRandomKey(), budget: 100, used: 23.40, expires: '2025-09-30', active: true },
      { id: 3, name: 'Testing Key', key: 'sk-nex-test-' + this.generateRandomKey(), budget: 50, used: 8.20, expires: '2025-06-30', active: true }
    ];
  }

  /**
   * Initialize Claude models
   */
  initializeModels() {
    this.models = [
      { name: 'Claude Opus 4.8', id: 'claude-opus-4-8', input: 15.00, output: 75.00, context: '200K', rating: 5, color: 'amber' },
      { name: 'Claude Opus 4.7', id: 'claude-opus-4-7', input: 15.00, output: 75.00, context: '200K', rating: 5, color: 'amber' },
      { name: 'Claude Opus 4.6', id: 'claude-opus-4-6', input: 15.00, output: 75.00, context: '200K', rating: 5, color: 'amber' },
      { name: 'Claude Opus 4.5', id: 'claude-opus-4-5', input: 15.00, output: 75.00, context: '200K', rating: 5, color: 'amber' },
      { name: 'Claude Sonnet 3.7', id: 'claude-sonnet-3-7', input: 3.00, output: 15.00, context: '200K', rating: 4, color: 'sky' },
      { name: 'Claude Sonnet 3.5', id: 'claude-3-5-sonnet', input: 3.00, output: 15.00, context: '200K', rating: 4, color: 'sky' },
      { name: 'Claude Haiku 4.5', id: 'claude-haiku-4-5', input: 1.00, output: 5.00, context: '200K', rating: 3, color: 'emerald' }
    ];
  }

  /**
   * Initialize billing records
   */
  initializeBillingRecords() {
    const models = ['claude-3-5-sonnet', 'gpt-4o', 'gpt-4o-mini', 'deepseek-chat'];
    this.billingRecords = [];

    for (let i = 0; i < 20; i++) {
      const date = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
      const model = models[Math.floor(Math.random() * models.length)];
      const tokens = Math.floor(Math.random() * 5000) + 500;
      const cost = (tokens / 1000000) * 3 * 1.025;

      this.billingRecords.push({
        date: date.toISOString().split('T')[0],
        type: 'API Call',
        model,
        tokens,
        cost
      });
    }

    this.billingRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Language switcher
    const langBtn = document.getElementById('lang-switcher-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => this.handleLanguageSwitch());
    }

    // New key button
    const newKeyBtn = document.getElementById('new-key-btn');
    if (newKeyBtn) {
      newKeyBtn.addEventListener('click', () => this.openKeyModal());
    }

    // Modal close
    const closeKeyModal = document.getElementById('close-key-modal');
    const cancelKeyModal = document.getElementById('cancel-key-modal');
    if (closeKeyModal) closeKeyModal.addEventListener('click', () => this.closeKeyModal());
    if (cancelKeyModal) cancelKeyModal.addEventListener('click', () => this.closeKeyModal());

    // Create key
    const createKeyBtn = document.getElementById('create-key-btn');
    if (createKeyBtn) {
      createKeyBtn.addEventListener('click', () => this.createAPIKey());
    }

    // Recharge button
    const rechargeBtn = document.getElementById('recharge-btn');
    if (rechargeBtn) {
      rechargeBtn.addEventListener('click', () => this.switchTab('wallet'));
    }

    // Wallet buttons
    const cryptoDepositBtn = document.getElementById('crypto-deposit-btn');
    const alipayBtn = document.getElementById('alipay-btn');
    const wechatBtn = document.getElementById('wechat-btn');

    if (cryptoDepositBtn) {
      cryptoDepositBtn.addEventListener('click', () => this.handleCryptoDeposit());
    }
    if (alipayBtn) {
      alipayBtn.addEventListener('click', () => this.handleFiatDeposit('alipay'));
    }
    if (wechatBtn) {
      wechatBtn.addEventListener('click', () => this.handleFiatDeposit('wechat'));
    }

    // Router settings
    const saveRouterBtn = document.getElementById('save-router-btn');
    const latencySlider = document.getElementById('latency-slider');

    if (saveRouterBtn) {
      saveRouterBtn.addEventListener('click', () => this.saveRouterConfig());
    }
    if (latencySlider) {
      latencySlider.addEventListener('input', (e) => {
        document.getElementById('latency-value').textContent = e.target.value + 'ms';
      });
    }

    // Chat form
    const chatForm = document.getElementById('chat-form');
    if (chatForm) {
      chatForm.addEventListener('submit', (e) => this.handleChatSubmit(e));
    }

    // Referral copy
    const copyRefBtn = document.getElementById('copy-ref-btn');
    if (copyRefBtn) {
      copyRefBtn.addEventListener('click', () => this.copyReferralCode());
    }

    // Sovereign Status Bar
    this.setupStatusBar();
  }

  /**
   * Setup sovereign status bar interactions
   */
  setupStatusBar() {
    const avatarBtn = document.getElementById('avatar-trigger-btn');
    const dropdown = document.getElementById('status-dropdown');
    const didCopyBtn = document.getElementById('did-copy-btn');
    const logoutBtn = document.getElementById('btn-logout-sovereign');

    // Toggle dropdown
    if (avatarBtn && dropdown) {
      avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
        avatarBtn.classList.toggle('active');
      });
    }

    // Click outside to close
    document.addEventListener('click', (e) => {
      if (dropdown && !dropdown.contains(e.target) && !avatarBtn.contains(e.target)) {
        dropdown.classList.remove('show');
        avatarBtn.classList.remove('active');
      }
    });

    // Copy DID
    if (didCopyBtn) {
      didCopyBtn.addEventListener('click', () => {
        const didText = document.getElementById('did-address')?.textContent || '';
        navigator.clipboard.writeText(didText).then(() => {
          toast.show(i18n.t('user_console.notif_did_copied') || 'DID copied!', 'success');
        }).catch(() => {
          // Fallback
          const tmp = document.createElement('input');
          tmp.value = didText;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
          toast.show(i18n.t('user_console.notif_did_copied') || 'DID copied!', 'success');
        });
      });
    }

    // Logout
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try {
          await authService.logout();
        } catch {
          // Force redirect even if API fails
          window.location.href = '/pages/secure-auth/index.html';
        }
      });
    }

    // Policy toggles
    const circuitToggle = document.getElementById('policy-circuit-toggle');
    const probeToggle = document.getElementById('policy-probe-toggle');
    [circuitToggle, probeToggle].forEach(toggle => {
      if (toggle) {
        toggle.addEventListener('change', () => {
          console.log('Sovereign SLA failover configuration hot-reloaded.');
        });
      }
    });

    // Populate user data
    this.populateStatusBar();
  }

  /**
   * Populate status bar with current user data
   */
  async populateStatusBar() {
    const user = await authService.getCurrentUser();
    if (!user) return;

    // Update DID
    const didEl = document.getElementById('did-address');
    if (didEl && user.id) {
      const hash = user.id.toString(16).padStart(4, '0');
      didEl.textContent = `did:nex:${hash}...${hash.split('').reverse().join('')}`;
    }

    // Update profile title
    const titleEl = document.getElementById('profile-title');
    if (titleEl) {
      titleEl.textContent = `Sovereign Node #${user.id || '---'}`;
    }

    // Update balance
    const balanceEl = document.getElementById('menu-balance-display');
    if (balanceEl) {
      balanceEl.textContent = (user.balance || 0).toFixed(6);
    }

    // Update sidebar user info
    const emailEl = document.getElementById('user-email');
    if (emailEl) {
      emailEl.textContent = user.email || 'unknown';
    }
  }

  /**
   * Setup tab navigation
   */
  setupTabNavigation() {
    const sidebarItems = document.querySelectorAll('.sidebar-item');

    sidebarItems.forEach(item => {
      item.addEventListener('click', () => {
        const tabId = item.dataset.tab;
        this.switchTab(tabId);
      });
    });
  }

  /**
   * Switch tab
   */
  switchTab(tabId) {
    this.currentTab = tabId;

    // Update sidebar
    document.querySelectorAll('.sidebar-item').forEach(item => {
      if (item.dataset.tab === tabId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Hide all tabs
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.add('hidden');
    });

    // Show current tab
    const currentPane = document.getElementById(`tab-${tabId}`);
    if (currentPane) {
      currentPane.classList.remove('hidden');
    }

    // Update page title
    this.updatePageTitle(tabId);

    // Re-initialize icons
    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Update page title based on tab
   */
  updatePageTitle(tabId) {
    const titleEl = document.getElementById('page-title');
    const descEl = document.getElementById('page-desc');

    const titles = {
      overview: { title: i18n.t('user_console.menu_overview'), desc: i18n.t('user_console.ov_desc') },
      keys: { title: i18n.t('user_console.keys_title'), desc: i18n.t('user_console.keys_desc') },
      models: { title: i18n.t('user_console.models_title'), desc: i18n.t('user_console.models_desc') },
      wallet: { title: i18n.t('user_console.wallet_title'), desc: i18n.t('user_console.wallet_desc') },
      router: { title: i18n.t('user_console.router_title'), desc: i18n.t('user_console.router_desc') },
      chat: { title: i18n.t('user_console.chat_title'), desc: i18n.t('user_console.chat_desc') },
      referral: { title: i18n.t('user_console.ref_title'), desc: i18n.t('user_console.ref_desc') },
      billing: { title: i18n.t('user_console.billing_title'), desc: i18n.t('user_console.billing_desc') }
    };

    const info = titles[tabId] || titles.overview;
    if (titleEl) titleEl.textContent = info.title;
    if (descEl) descEl.textContent = info.desc;
  }

  /**
   * Open key modal
   */
  openKeyModal() {
    const modal = document.getElementById('key-modal');
    modal.classList.remove('hidden');
  }

  /**
   * Close key modal
   */
  closeKeyModal() {
    const modal = document.getElementById('key-modal');
    modal.classList.add('hidden');
  }

  /**
   * Create API key
   */
  createAPIKey() {
    const nameInput = document.getElementById('key-name-input');
    const budgetInput = document.getElementById('key-budget-input');
    const expiresSelect = document.getElementById('key-expires-select');

    const name = nameInput.value.trim();
    const budget = parseFloat(budgetInput.value);
    const expiresValue = expiresSelect.value;

    if (!name) {
      toast.show('Please enter a key name', 'error');
      return;
    }

    if (isNaN(budget) || budget <= 0) {
      toast.show('Please enter a valid budget', 'error');
      return;
    }

    // Calculate expiry date
    let expires = 'Never';
    if (expiresValue !== 'never') {
      const days = parseInt(expiresValue);
      const date = new Date();
      date.setDate(date.getDate() + days);
      expires = date.toISOString().split('T')[0];
    }

    const newKey = {
      id: this.apiKeys.length + 1,
      name,
      key: 'sk-nex-' + this.generateRandomKey(),
      budget,
      used: 0,
      expires,
      active: true
    };

    this.apiKeys.push(newKey);
    this.renderAPIKeys();
    this.populateChatKeys();
    this.closeKeyModal();

    toast.show(`API Key "${name}" created successfully`, 'success');

    // Clear inputs
    nameInput.value = '';
    budgetInput.value = '100';
    expiresSelect.value = '30';
  }

  /**
   * Delete API key
   */
  deleteAPIKey(keyId) {
    if (!confirm('Are you sure you want to delete this API key?')) {
      return;
    }

    this.apiKeys = this.apiKeys.filter(k => k.id !== keyId);
    this.renderAPIKeys();
    this.populateChatKeys();
    toast.show('API Key deleted', 'success');
  }

  /**
   * Copy API key
   */
  copyAPIKey(key) {
    navigator.clipboard.writeText(key);
    toast.show('API Key copied to clipboard', 'success');
  }

  /**
   * Generate random key
   */
  generateRandomKey() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Render API keys table
   */
  renderAPIKeys() {
    const tbody = document.getElementById('keys-table-body');
    if (!tbody) return;

    tbody.innerHTML = this.apiKeys.map(key => `
      <tr class="hover:bg-neutral-950/50 transition-colors">
        <td class="px-6 py-4">
          <div class="font-medium text-white">${key.name}</div>
          <div class="text-[10px] text-neutral-600 mt-1">ID-${String(key.id).padStart(4, '0')}</div>
        </td>
        <td class="px-6 py-4">
          <div class="flex items-center gap-2">
            <span class="font-mono text-xs text-neutral-400">${key.key.substring(0, 20)}...</span>
            <button onclick="userConsole.copyAPIKey('${key.key}')" class="text-neutral-500 hover:text-amber-400 transition-colors">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
        <td class="px-6 py-4">
          <div class="text-sm text-white font-mono">$${key.budget.toFixed(2)}</div>
        </td>
        <td class="px-6 py-4">
          <div class="text-sm font-mono ${key.used / key.budget > 0.8 ? 'text-red-400' : 'text-emeraldAccent'}">$${key.used.toFixed(2)}</div>
          <div class="w-full bg-neutral-900 h-1 rounded-full mt-2">
            <div class="bg-amber-500 h-1 rounded-full" style="width: ${(key.used / key.budget * 100).toFixed(0)}%"></div>
          </div>
        </td>
        <td class="px-6 py-4">
          <span class="text-xs text-neutral-400">${key.expires}</span>
        </td>
        <td class="px-6 py-4">
          <button onclick="userConsole.deleteAPIKey(${key.id})" class="p-2 bg-neutral-900 hover:bg-red-500/20 border border-neutral-800 hover:border-red-500/30 rounded text-neutral-400 hover:text-red-400 transition-all">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>
    `).join('');

    // Update active keys count
    const activeKeysCount = document.getElementById('active-keys-count');
    if (activeKeysCount) {
      activeKeysCount.textContent = this.apiKeys.length;
    }

    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Render models
   */
  renderModels() {
    const grid = document.getElementById('models-grid');
    if (!grid) return;

    grid.innerHTML = this.models.map(model => `
      <div class="premium-glass rounded-2xl p-6 hover:border-${model.color}-500/20 transition-all group">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-bold text-white">${model.name}</h3>
          <div class="flex gap-0.5">
            ${Array(model.rating).fill('<i data-lucide="star" class="w-3 h-3 fill-amber-400 text-amber-400"></i>').join('')}
          </div>
        </div>
        <div class="space-y-2 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-neutral-500">Input:</span>
            <span class="font-mono text-white">$${model.input.toFixed(2)}/M</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-neutral-500">Output:</span>
            <span class="font-mono text-white">$${model.output.toFixed(2)}/M</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-neutral-500">Context:</span>
            <span class="font-mono text-${model.color}-400">${model.context}</span>
          </div>
        </div>
        <div class="mt-4 pt-4 border-t border-neutral-900">
          <span class="text-[10px] font-mono text-neutral-600 uppercase">Model ID</span>
          <p class="text-xs font-mono text-neutral-400 mt-1">${model.id}</p>
        </div>
      </div>
    `).join('');

    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Render billing records
   */
  renderBillingRecords() {
    const tbody = document.getElementById('billing-table-body');
    if (!tbody) return;

    tbody.innerHTML = this.billingRecords.slice(0, 50).map(record => `
      <tr class="hover:bg-neutral-950/50 transition-colors">
        <td class="px-6 py-3 text-xs text-neutral-400">${record.date}</td>
        <td class="px-6 py-3 text-xs text-white">${record.type}</td>
        <td class="px-6 py-3 text-xs font-mono text-amber-400">${record.model}</td>
        <td class="px-6 py-3 text-xs font-mono text-white">${record.tokens.toLocaleString()}</td>
        <td class="px-6 py-3 text-xs font-mono text-emeraldAccent">$${record.cost.toFixed(4)}</td>
      </tr>
    `).join('');
  }

  /**
   * Populate chat keys dropdown
   */
  populateChatKeys() {
    const select = document.getElementById('chat-key');
    if (!select) return;

    select.innerHTML = this.apiKeys.map(key => `
      <option value="${key.id}">${key.name} (${key.key.substring(0, 15)}...)</option>
    `).join('');
  }

  /**
   * Handle crypto deposit
   */
  handleCryptoDeposit() {
    navigator.clipboard.writeText('TXvN8K9...4pZqR2');
    toast.show('Deposit address copied to clipboard', 'success');
  }

  /**
   * Handle fiat deposit
   */
  handleFiatDeposit(method) {
    const amount = document.getElementById('fiat-amount').value;
    toast.show(`${method === 'alipay' ? 'Alipay' : 'WeChat'} payment initiated for $${amount}`, 'success');
  }

  /**
   * Save router config
   */
  saveRouterConfig() {
    toast.show('Router configuration saved', 'success');
  }

  /**
   * Handle chat submit
   */
  handleChatSubmit(e) {
    e.preventDefault();

    const input = document.getElementById('chat-input');
    const message = input.value.trim();

    if (!message) return;

    // Add user message
    this.addChatMessage('user', message);
    input.value = '';

    // Simulate AI response
    setTimeout(() => {
      this.addChatMessage('assistant', 'This is a simulated response. In production, this would call the actual API.');
    }, 1000);
  }

  /**
   * Add chat message
   */
  addChatMessage(role, content) {
    const messagesDiv = document.getElementById('chat-messages');
    if (!messagesDiv) return;

    const messageEl = document.createElement('div');
    messageEl.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'}`;

    messageEl.innerHTML = `
      <div class="max-w-[80%] px-4 py-3 rounded-xl ${role === 'user' ? 'bg-amber-500 text-slateBlack' : 'bg-neutral-900 text-white'} text-sm">
        ${content}
      </div>
    `;

    messagesDiv.appendChild(messageEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  /**
   * Copy referral code
   */
  copyReferralCode() {
    navigator.clipboard.writeText('NEX-INV-A001');
    toast.show('Referral code copied to clipboard', 'success');
  }

  /**
   * Handle language switch
   */
  handleLanguageSwitch() {
    const newLocale = i18n.toggleLanguage();
    const langText = document.getElementById('lang-btn-text');

    if (langText) {
      langText.textContent = newLocale === 'zh' ? 'EN' : '中文';
    }

    i18n.translatePage();
    this.updatePageTitle(this.currentTab);
    toast.show(i18n.t('user_console.notif_lang_switch'), 'success');

    if (createIcons && icons) {
      createIcons({ icons });
    }
  }
}

// Create global instance
const userConsole = new UserConsole();
window.userConsole = userConsole;

export default UserConsole;
