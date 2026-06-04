/**
 * TopBar Component
 * Top navigation bar with user info, notifications, and quick actions
 */

import i18n from '../../lib/i18n.js';
import authService from '../../lib/auth.js';
import Breadcrumb from './Breadcrumb.js';
import { createIcons, icons } from 'lucide';

export default class TopBar {
  constructor(options = {}) {
    this.options = {
      showBreadcrumb: true,
      onMenuClick: null,
      ...options
    };

    this.element = null;
    this.breadcrumb = null;
    this.currentUser = null;
  }

  /**
   * Render top bar HTML
   * @returns {string}
   */
  render() {
    return `
      <div class="topbar">
        <div class="topbar-left">
          <!-- Mobile Menu Button -->
          <button class="mobile-menu-btn lg:hidden" id="mobile-menu-btn">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>

          <!-- Breadcrumb -->
          ${this.options.showBreadcrumb ? '<div id="breadcrumb-container"></div>' : ''}
        </div>

        <div class="topbar-right">
          <!-- Search (Optional) -->
          <button class="topbar-action" id="search-btn" title="Search">
            <i data-lucide="search" class="w-4 h-4"></i>
          </button>

          <!-- Notifications -->
          <div class="topbar-notification">
            <button class="topbar-action" id="notifications-btn" title="Notifications">
              <i data-lucide="bell" class="w-4 h-4"></i>
              <span class="notification-badge" id="notification-badge">3</span>
            </button>

            <!-- Notification Dropdown -->
            <div class="notification-dropdown hidden" id="notification-dropdown">
              <div class="notification-header">
                <span class="text-sm font-bold text-white" data-i18n="common.notifications">Notifications</span>
                <button class="text-xs text-amber-400 hover:text-amber-300" data-i18n="common.mark_read">Mark all read</button>
              </div>
              <div class="notification-list">
                <div class="notification-item unread">
                  <div class="notification-icon bg-amber-500/10">
                    <i data-lucide="alert-circle" class="w-4 h-4 text-amber-400"></i>
                  </div>
                  <div class="notification-content">
                    <p class="notification-text">API quota running low</p>
                    <span class="notification-time">2 minutes ago</span>
                  </div>
                </div>
                <div class="notification-item unread">
                  <div class="notification-icon bg-emerald-500/10">
                    <i data-lucide="check-circle" class="w-4 h-4 text-emeraldAccent"></i>
                  </div>
                  <div class="notification-content">
                    <p class="notification-text">Payment successful</p>
                    <span class="notification-time">1 hour ago</span>
                  </div>
                </div>
                <div class="notification-item">
                  <div class="notification-icon bg-sky-500/10">
                    <i data-lucide="info" class="w-4 h-4 text-skyBlue"></i>
                  </div>
                  <div class="notification-content">
                    <p class="notification-text">New API version available</p>
                    <span class="notification-time">3 hours ago</span>
                  </div>
                </div>
              </div>
              <div class="notification-footer">
                <a href="#" class="text-xs text-neutral-400 hover:text-white" data-i18n="common.view_all">View all notifications</a>
              </div>
            </div>
          </div>

          <!-- Language Switcher -->
          <button class="topbar-action" id="lang-switcher" title="Switch language">
            <i data-lucide="languages" class="w-4 h-4 text-amber-400"></i>
            <span class="text-xs font-mono font-bold" id="lang-text">${i18n.getLocale() === 'zh' ? 'EN' : '中文'}</span>
          </button>

          <!-- User Menu -->
          <div class="topbar-user">
            <button class="user-menu-btn" id="user-menu-btn">
              <div class="user-avatar-small">
                ${this.getUserInitials()}
              </div>
              <i data-lucide="chevron-down" class="w-3 h-3"></i>
            </button>

            <!-- User Dropdown -->
            <div class="user-dropdown hidden" id="user-dropdown">
              <div class="user-dropdown-header">
                <div class="user-avatar">
                  ${this.getUserInitials()}
                </div>
                <div>
                  <p class="text-sm font-bold text-white" id="user-name-display">${this.currentUser?.name || 'User'}</p>
                  <p class="text-xs text-neutral-500" id="user-email-display">${this.currentUser?.email || ''}</p>
                </div>
              </div>

              <div class="user-dropdown-divider"></div>

              <a href="/pages/console/index.html#settings" class="user-dropdown-item">
                <i data-lucide="user" class="w-4 h-4"></i>
                <span data-i18n="common.profile">Profile</span>
              </a>
              <a href="/pages/console/index.html#settings" class="user-dropdown-item">
                <i data-lucide="settings" class="w-4 h-4"></i>
                <span data-i18n="common.settings">Settings</span>
              </a>
              <a href="/pages/api-docs/index.html" class="user-dropdown-item">
                <i data-lucide="book-open" class="w-4 h-4"></i>
                <span data-i18n="common.documentation">Documentation</span>
              </a>

              <div class="user-dropdown-divider"></div>

              <button class="user-dropdown-item text-red-400 hover:bg-red-500/10" id="topbar-logout-btn">
                <i data-lucide="log-out" class="w-4 h-4"></i>
                <span data-i18n="common.logout">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Get user initials
   * @returns {string}
   */
  getUserInitials() {
    if (!this.currentUser?.name) return 'U';
    const parts = this.currentUser.name.split(' ');
    if (parts.length >= 2) {
      return parts[0][0] + parts[1][0];
    }
    return this.currentUser.name[0];
  }

  /**
   * Mount top bar to DOM
   * @param {string} selector
   */
  async mount(selector) {
    const container = document.querySelector(selector);
    if (!container) {
      console.error(`TopBar container not found: ${selector}`);
      return;
    }

    this.currentUser = await authService.getCurrentUser();
    container.innerHTML = this.render();
    this.element = container.querySelector('.topbar');

    // Mount breadcrumb if enabled
    if (this.options.showBreadcrumb) {
      this.breadcrumb = new Breadcrumb();
      this.breadcrumb.mount('#breadcrumb-container');
    }

    this.attachEventListeners();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    // Translate
    i18n.translatePage();
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Mobile menu button
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn && this.options.onMenuClick) {
      mobileMenuBtn.addEventListener('click', this.options.onMenuClick);
    }

    // Notifications
    const notificationsBtn = document.getElementById('notifications-btn');
    const notificationDropdown = document.getElementById('notification-dropdown');
    if (notificationsBtn && notificationDropdown) {
      notificationsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDropdown(notificationDropdown);
      });
    }

    // User menu
    const userMenuBtn = document.getElementById('user-menu-btn');
    const userDropdown = document.getElementById('user-dropdown');
    if (userMenuBtn && userDropdown) {
      userMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDropdown(userDropdown);
      });
    }

    // Language switcher
    const langSwitcher = document.getElementById('lang-switcher');
    if (langSwitcher) {
      langSwitcher.addEventListener('click', () => this.handleLanguageSwitch());
    }

    // Logout button
    const logoutBtn = document.getElementById('topbar-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.handleLogout());
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.topbar-notification') && notificationDropdown) {
        notificationDropdown.classList.add('hidden');
      }
      if (!e.target.closest('.topbar-user') && userDropdown) {
        userDropdown.classList.add('hidden');
      }
    });
  }

  /**
   * Toggle dropdown
   * @param {HTMLElement} dropdown
   */
  toggleDropdown(dropdown) {
    const isHidden = dropdown.classList.contains('hidden');

    // Close all dropdowns
    document.querySelectorAll('.notification-dropdown, .user-dropdown').forEach(d => {
      d.classList.add('hidden');
    });

    // Toggle current dropdown
    if (isHidden) {
      dropdown.classList.remove('hidden');
    }
  }

  /**
   * Handle language switch
   */
  handleLanguageSwitch() {
    const newLocale = i18n.toggleLanguage();
    const langText = document.getElementById('lang-text');

    if (langText) {
      langText.textContent = newLocale === 'zh' ? 'EN' : '中文';
    }

    i18n.translatePage();

    // Emit custom event
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { locale: newLocale } }));
  }

  /**
   * Handle logout
   */
  async handleLogout() {
    if (confirm(i18n.t('common.confirm_logout') || 'Are you sure you want to logout?')) {
      await authService.logout();
    }
  }

  /**
   * Update breadcrumb
   * @param {Array<Object>} items
   */
  updateBreadcrumb(items) {
    if (this.breadcrumb) {
      this.breadcrumb.update(items);
    }
  }

  /**
   * Update notification badge
   * @param {number} count
   */
  updateNotificationCount(count) {
    const badge = document.getElementById('notification-badge');
    if (badge) {
      if (count > 0) {
        badge.textContent = count > 9 ? '9+' : count;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }
  }

  /**
   * Destroy top bar
   */
  destroy() {
    if (this.breadcrumb) {
      this.breadcrumb.destroy();
    }
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
