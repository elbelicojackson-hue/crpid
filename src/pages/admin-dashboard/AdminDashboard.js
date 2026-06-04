/**
 * AdminDashboard Module
 * Complete admin dashboard with Chart.js, user management, and real-time monitoring
 */

import i18n from '../../lib/i18n.js';
import toast from '../../lib/toast.js';
import authService from '../../lib/auth.js';
import { createIcons, icons } from 'lucide';

class AdminDashboard {
  constructor() {
    this.chart = null;
    this.users = [];
    this.logs = [];
    this.currentEditUserId = null;
    this.logsPaused = false;
    this.logInterval = null;
    this.kpiInterval = null;
    this.chartData = {
      labels: [],
      latency: [],
      qps: []
    };
    this.init();
  }

  /**
   * Initialize admin dashboard
   */
  async init() {
    // Check admin auth + admin role
    await authService.requireRole('admin');

    // Wait for i18n
    await i18n.init();

    // Initialize users
    this.initializeUsers();

    // Setup Chart.js
    this.setupChart();

    // Setup event listeners
    this.setupEventListeners();

    // Start real-time updates
    this.startLogSimulation();
    this.startKPIUpdates();

    // Render initial state
    this.renderUserTable();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    console.log('✓ AdminDashboard initialized');
  }

  /**
   * Initialize mock user data
   */
  initializeUsers() {
    this.users = [
      { id: 1, email: 'alice@techcorp.io', balance: 350.00, usage: 25000000, route: 'Tokyo', status: 'ACTIVE' },
      { id: 2, email: 'bob@startupinc.com', balance: 120.50, usage: 8500000, route: 'Frankfurt', status: 'ACTIVE' },
      { id: 3, email: 'charlie@dev.ai', balance: 850.00, usage: 68000000, route: 'Singapore', status: 'ACTIVE' },
      { id: 4, email: 'diana@research.edu', balance: 25.00, usage: 1200000, route: 'Tokyo', status: 'THROTTLED' },
      { id: 5, email: 'eve@malicious.net', balance: 0.00, usage: 0, route: 'Frankfurt', status: 'BANNED' },
      { id: 6, email: 'frank@enterprise.io', balance: 1200.00, usage: 125000000, route: 'Singapore', status: 'ACTIVE' },
      { id: 7, email: 'grace@cloud.dev', balance: 450.75, usage: 32000000, route: 'Tokyo', status: 'ACTIVE' },
      { id: 8, email: 'henry@ml.co', balance: 75.00, usage: 5000000, route: 'Frankfurt', status: 'ACTIVE' },
      { id: 9, email: 'iris@datascience.org', balance: 15.00, usage: 800000, route: 'Singapore', status: 'THROTTLED' },
      { id: 10, email: 'jack@innovate.io', balance: 600.00, usage: 48000000, route: 'Tokyo', status: 'ACTIVE' }
    ];
  }

  /**
   * Setup Chart.js performance chart
   */
  setupChart() {
    const canvas = document.getElementById('performance-chart-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Initialize with 20 data points
    for (let i = 0; i < 20; i++) {
      this.chartData.labels.push('');
      this.chartData.latency.push(Math.random() * 5 + 10);
      this.chartData.qps.push(Math.random() * 50 + 100);
    }

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.chartData.labels,
        datasets: [
          {
            label: 'Latency (ms)',
            data: this.chartData.latency,
            borderColor: 'rgba(56, 189, 248, 1)',
            backgroundColor: 'rgba(56, 189, 248, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            yAxisID: 'y'
          },
          {
            label: 'QPS',
            data: this.chartData.qps,
            borderColor: 'rgba(245, 158, 11, 1)',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: false
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            grid: {
              color: 'rgba(255, 255, 255, 0.05)'
            },
            ticks: {
              color: 'rgba(56, 189, 248, 0.8)'
            }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            grid: {
              drawOnChartArea: false
            },
            ticks: {
              color: 'rgba(245, 158, 11, 0.8)'
            }
          }
        }
      }
    });

    // Update chart every 3 seconds
    setInterval(() => this.updateChart(), 3000);
  }

  /**
   * Update chart with new data
   */
  updateChart() {
    if (!this.chart) return;

    // Add new data
    this.chartData.latency.push(Math.random() * 5 + 10);
    this.chartData.qps.push(Math.random() * 50 + 100);
    this.chartData.labels.push('');

    // Remove old data (keep last 20)
    if (this.chartData.latency.length > 20) {
      this.chartData.latency.shift();
      this.chartData.qps.shift();
      this.chartData.labels.shift();
    }

    this.chart.update('none');
  }

  /**
   * Setup all event listeners
   */
  setupEventListeners() {
    // Language switcher
    const langBtn = document.getElementById('lang-switcher-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => this.handleLanguageSwitch());
    }

    // Emergency stop
    const emergencyBtn = document.getElementById('emergency-shutdown-btn');
    if (emergencyBtn) {
      emergencyBtn.addEventListener('click', () => this.handleEmergencyStop());
    }

    // Add user button
    const addUserBtn = document.getElementById('add-user-btn');
    if (addUserBtn) {
      addUserBtn.addEventListener('click', () => this.toggleAddUserDrawer());
    }

    // Confirm add user
    const confirmAddBtn = document.getElementById('confirm-add-user-btn');
    if (confirmAddBtn) {
      confirmAddBtn.addEventListener('click', () => this.handleAddUser());
    }

    // Commit collateral
    const commitBtn = document.getElementById('commit-collateral-btn');
    if (commitBtn) {
      commitBtn.addEventListener('click', () => this.handleCommitCollateral());
    }

    // User search
    const searchInput = document.getElementById('user-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.filterUsers(e.target.value));
    }

    // Status filters
    const filterBtns = document.querySelectorAll('.status-filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => this.handleStatusFilter(btn));
    });

    // Modal close
    const closeModalBtn = document.getElementById('close-modal-btn');
    const cancelModalBtn = document.getElementById('cancel-modal-btn');
    if (closeModalBtn) closeModalBtn.addEventListener('click', () => this.closeBalanceModal());
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', () => this.closeBalanceModal());

    // Modal save
    const saveBalanceBtn = document.getElementById('save-balance-btn');
    if (saveBalanceBtn) {
      saveBalanceBtn.addEventListener('click', () => this.handleSaveBalance());
    }

    // Toggle logs
    const toggleLogsBtn = document.getElementById('toggle-logs-btn');
    if (toggleLogsBtn) {
      toggleLogsBtn.addEventListener('click', () => this.toggleLogs());
    }
  }

  /**
   * Render user table
   */
  renderUserTable(filteredUsers = null) {
    const tbody = document.getElementById('user-table-body');
    if (!tbody) return;

    const usersToRender = filteredUsers || this.users;

    tbody.innerHTML = usersToRender.map(user => `
      <tr class="hover:bg-neutral-950/50 transition-colors">
        <td class="px-4 py-3">
          <div class="font-mono text-white text-xs">${user.email}</div>
          <div class="text-[10px] text-neutral-600 mt-0.5">UID-${String(user.id).padStart(4, '0')}</div>
        </td>
        <td class="px-4 py-3">
          <div class="font-mono text-xs text-white">${(user.usage / 1000000).toFixed(1)}M</div>
          <div class="text-[10px] text-neutral-600">tokens</div>
        </td>
        <td class="px-4 py-3">
          <div class="font-mono text-base font-bold ${user.balance < 50 ? 'text-red-400' : 'text-emeraldAccent'}">$${user.balance.toFixed(2)}</div>
        </td>
        <td class="px-4 py-3">
          <span class="text-xs px-2 py-1 bg-neutral-900 border border-neutral-800 rounded font-mono text-neutral-400">${user.route}</span>
        </td>
        <td class="px-4 py-3">
          <span class="text-[10px] px-2 py-1 rounded font-mono font-bold ${this.getStatusClass(user.status)}">${user.status}</span>
        </td>
        <td class="px-4 py-3">
          <div class="flex items-center gap-2">
            <button onclick="adminDashboard.openBalanceModal(${user.id})" class="p-1.5 bg-neutral-900 hover:bg-amber-500/20 border border-neutral-800 hover:border-amber-500/30 rounded text-neutral-400 hover:text-amber-400 transition-all" title="Edit Balance">
              <i data-lucide="edit" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="adminDashboard.toggleUserStatus(${user.id})" class="p-1.5 bg-neutral-900 hover:bg-red-500/20 border border-neutral-800 hover:border-red-500/30 rounded text-neutral-400 hover:text-red-400 transition-all" title="${user.status === 'BANNED' ? 'Unban' : 'Suspend'}">
              <i data-lucide="${user.status === 'BANNED' ? 'unlock' : 'ban'}" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="adminDashboard.rechargeUser(${user.id})" class="p-1.5 bg-neutral-900 hover:bg-emerald-500/20 border border-neutral-800 hover:border-emerald-500/30 rounded text-neutral-400 hover:text-emerald-400 transition-all" title="Recharge">
              <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Get status badge class
   */
  getStatusClass(status) {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-500/10 text-emeraldAccent';
      case 'BANNED':
        return 'bg-red-500/10 text-red-400';
      case 'THROTTLED':
        return 'bg-amber-500/10 text-amber-400';
      default:
        return 'bg-neutral-500/10 text-neutral-400';
    }
  }

  /**
   * Open balance edit modal
   */
  openBalanceModal(userId) {
    const user = this.users.find(u => u.id === userId);
    if (!user) return;

    this.currentEditUserId = userId;
    const modal = document.getElementById('balance-modal');
    const emailEl = document.getElementById('modal-user-email');
    const balanceInput = document.getElementById('balance-input');

    emailEl.textContent = user.email;
    balanceInput.value = user.balance.toFixed(2);
    modal.classList.remove('hidden');
  }

  /**
   * Close balance modal
   */
  closeBalanceModal() {
    const modal = document.getElementById('balance-modal');
    modal.classList.add('hidden');
    this.currentEditUserId = null;
  }

  /**
   * Save balance changes
   */
  handleSaveBalance() {
    const balanceInput = document.getElementById('balance-input');
    const newBalance = parseFloat(balanceInput.value);

    if (isNaN(newBalance) || newBalance < 0) {
      toast.show(i18n.t('admin_dashboard.notif_invalid_amount'), 'error');
      return;
    }

    const user = this.users.find(u => u.id === this.currentEditUserId);
    if (user) {
      user.balance = newBalance;
      this.renderUserTable();
      toast.show(i18n.t('admin_dashboard.notif_balance_updated'), 'success');
    }

    this.closeBalanceModal();
  }

  /**
   * Toggle user status
   */
  toggleUserStatus(userId) {
    const user = this.users.find(u => u.id === userId);
    if (!user) return;

    if (user.status === 'BANNED') {
      user.status = 'ACTIVE';
      toast.show(`${user.email} unbanned`, 'success');
    } else {
      user.status = 'BANNED';
      toast.show(`${user.email} suspended`, 'warning');
    }

    this.renderUserTable();
  }

  /**
   * Recharge user
   */
  rechargeUser(userId) {
    const user = this.users.find(u => u.id === userId);
    if (!user) return;

    user.balance += 100;
    this.renderUserTable();
    toast.show(`Added $100 to ${user.email}`, 'success');
  }

  /**
   * Filter users by search query
   */
  filterUsers(query) {
    const filtered = this.users.filter(user => {
      const searchText = query.toLowerCase();
      return user.email.toLowerCase().includes(searchText) ||
             user.route.toLowerCase().includes(searchText) ||
             `uid-${String(user.id).padStart(4, '0')}`.includes(searchText);
    });
    this.renderUserTable(filtered);
  }

  /**
   * Handle status filter
   */
  handleStatusFilter(btn) {
    const status = btn.dataset.status;

    document.querySelectorAll('.status-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (status === 'ALL') {
      this.renderUserTable();
    } else {
      const filtered = this.users.filter(u => u.status === status);
      this.renderUserTable(filtered);
    }
  }

  /**
   * Toggle add user drawer
   */
  toggleAddUserDrawer() {
    const drawer = document.getElementById('add-user-drawer');
    drawer.classList.toggle('hidden');
  }

  /**
   * Handle add user
   */
  handleAddUser() {
    const email = document.getElementById('new-user-email').value;
    const balance = parseFloat(document.getElementById('new-user-balance').value);
    const route = document.getElementById('new-user-route').value;

    if (!email || isNaN(balance)) {
      toast.show('Invalid input', 'error');
      return;
    }

    const newUser = {
      id: this.users.length + 1,
      email,
      balance,
      usage: 0,
      route,
      status: 'ACTIVE'
    };

    this.users.push(newUser);
    this.renderUserTable();
    this.toggleAddUserDrawer();
    toast.show(`User ${email} added`, 'success');
  }

  /**
   * Handle commit collateral
   */
  handleCommitCollateral() {
    const input = document.getElementById('collateral-input');
    const amount = parseFloat(input.value);

    if (isNaN(amount) || amount <= 0) {
      toast.show('Invalid collateral amount', 'error');
      return;
    }

    toast.show(`Committed $${amount.toLocaleString()} to escrow`, 'success');
    input.value = '';
  }

  /**
   * Handle emergency stop
   */
  handleEmergencyStop() {
    if (!confirm('⚠️ EMERGENCY SHUTDOWN\n\nThis will halt all gateway nodes immediately.\n\nAre you sure?')) {
      return;
    }

    toast.show('🔴 EMERGENCY STOP INITIATED - All nodes halting...', 'error');

    // Stop all intervals
    if (this.logInterval) clearInterval(this.logInterval);
    if (this.kpiInterval) clearInterval(this.kpiInterval);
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
    toast.show(i18n.t('admin_dashboard.notif_lang_switch'), 'success');

    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Start log simulation
   */
  startLogSimulation() {
    this.logInterval = setInterval(() => {
      if (this.logsPaused) return;

      const models = ['claude-3-5-sonnet', 'gpt-4o', 'gpt-4o-mini', 'deepseek-chat'];
      const routes = ['Tokyo', 'Frankfurt', 'Singapore'];
      const user = this.users[Math.floor(Math.random() * this.users.length)];
      const model = models[Math.floor(Math.random() * models.length)];
      const route = routes[Math.floor(Math.random() * routes.length)];
      const tokens = Math.floor(Math.random() * 5000) + 500;
      const cost = (tokens / 1000000) * 3 * 1.025;

      const log = {
        time: new Date().toLocaleTimeString(),
        user: user.email,
        model,
        route,
        tokens,
        cost
      };

      this.logs.unshift(log);
      if (this.logs.length > 150) this.logs.pop();

      this.renderLogs();
    }, 1200);
  }

  /**
   * Render logs
   */
  renderLogs() {
    const terminal = document.getElementById('log-terminal');
    if (!terminal) return;

    terminal.innerHTML = this.logs.slice(0, 50).map(log => `
      <div class="text-neutral-400">
        <span class="text-neutral-600">[${log.time}]</span>
        <span class="text-skyBlue">${log.route}</span>
        <span class="text-neutral-500">→</span>
        <span class="text-white">${log.user}</span>
        <span class="text-neutral-500">|</span>
        <span class="text-amber-400">${log.model}</span>
        <span class="text-neutral-500">|</span>
        <span class="text-emeraldAccent">${log.tokens}tok</span>
        <span class="text-neutral-500">|</span>
        <span class="text-white">$${log.cost.toFixed(4)}</span>
      </div>
    `).join('');
  }

  /**
   * Toggle logs pause/resume
   */
  toggleLogs() {
    this.logsPaused = !this.logsPaused;
    const btn = document.getElementById('toggle-logs-btn');
    const icon = btn.querySelector('i');
    const text = btn.querySelector('span');

    if (this.logsPaused) {
      icon.setAttribute('data-lucide', 'play');
      text.textContent = 'RESUME';
    } else {
      icon.setAttribute('data-lucide', 'pause');
      text.textContent = 'PAUSE';
    }

    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Start KPI updates
   */
  startKPIUpdates() {
    this.kpiInterval = setInterval(() => {
      // Update latency
      const latency = (Math.random() * 5 + 10).toFixed(1);
      const latencyEl = document.getElementById('latency-display');
      if (latencyEl) latencyEl.textContent = `${latency}ms`;

      // Update commission
      const totalBalance = this.users.reduce((sum, u) => sum + u.balance, 0);
      const commission = (totalBalance * 0.025).toFixed(2);
      const commissionEl = document.getElementById('commission-display');
      if (commissionEl) commissionEl.textContent = `$${commission}`;
    }, 1000);
  }
}

// Create global instance
const adminDashboard = new AdminDashboard();
window.adminDashboard = adminDashboard;

export default AdminDashboard;
