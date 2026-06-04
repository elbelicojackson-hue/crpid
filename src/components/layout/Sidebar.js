/**
 * Sidebar Component
 * Navigation sidebar with collapsible menu items
 */

import i18n from '../../lib/i18n.js';
import authService from '../../lib/auth.js';
import { createIcons, icons } from 'lucide';

export default class Sidebar {
  constructor(options = {}) {
    this.options = {
      collapsed: false,
      currentPage: 'dashboard',
      onToggle: null,
      ...options
    };

    this.element = null;
    this.isOpen = !this.options.collapsed;
    this.currentUser = null;
  }

  /**
   * Get menu items based on user role
   * @returns {Array<Object>}
   */
  async getMenuItems() {
    this.currentUser = await authService.getCurrentUser();
    const isAdmin = this.currentUser?.role === 'admin';

    const items = [
      {
        id: 'dashboard',
        label: 'dashboard.title',
        icon: 'layout-dashboard',
        href: '/pages/dashboard/index.html',
        roles: ['user', 'admin'],
      },
      {
        id: 'console',
        label: 'console.title',
        icon: 'terminal',
        href: '/pages/console/index.html',
        roles: ['user', 'admin'],
      },
      {
        id: 'api-docs',
        label: 'api_docs.title',
        icon: 'book-open',
        href: '/pages/api-docs/index.html',
        roles: ['user', 'admin'],
      },
      {
        section: true,
        label: 'common.admin',
        roles: ['admin'],
      },
      {
        id: 'admin',
        label: 'admin.title',
        icon: 'shield',
        href: '/pages/admin/index.html',
        roles: ['admin'],
      },
      {
        section: true,
        label: 'common.account',
        roles: ['user', 'admin'],
      },
      {
        id: 'settings',
        label: 'console.settings.title',
        icon: 'settings',
        href: '/pages/console/index.html#settings',
        roles: ['user', 'admin'],
      },
    ];

    // Filter by role
    return items.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(this.currentUser?.role);
    });
  }

  /**
   * Render sidebar HTML
   * @param {Array<Object>} menuItems
   * @returns {string}
   */
  renderMenu(menuItems) {
    let html = '';

    for (const item of menuItems) {
      if (item.section) {
        html += `
          <div class="menu-section">
            <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-600 font-bold px-4 py-2 block" data-i18n="${item.label}"></span>
          </div>
        `;
        continue;
      }

      const isActive = item.id === this.options.currentPage;
      const activeClass = isActive ? 'menu-item-active' : '';

      html += `
        <a href="${item.href}" class="menu-item ${activeClass}" data-page="${item.id}">
          <i data-lucide="${item.icon}" class="w-4 h-4"></i>
          <span class="menu-item-label" data-i18n="${item.label}"></span>
        </a>
      `;
    }

    return html;
  }

  /**
   * Render sidebar
   * @param {Array<Object>} menuItems
   * @returns {string}
   */
  render(menuItems) {
    const collapsedClass = this.isOpen ? '' : 'sidebar-collapsed';

    return `
      <aside class="sidebar ${collapsedClass}" id="sidebar">
        <!-- Logo -->
        <div class="sidebar-header">
          <a href="/pages/homepage/index.html" class="logo-link">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/10">
              <i data-lucide="shield-alert" class="w-4 h-4 text-slateBlack stroke-[2.5]"></i>
            </div>
            <div class="logo-text">
              <span class="font-extrabold tracking-wider text-white text-sm">NEX<span class="text-amber-400">API</span></span>
              <span class="text-[8px] block text-neutral-500 tracking-wider uppercase font-mono">Console</span>
            </div>
          </a>

          <!-- Toggle Button (Desktop) -->
          <button class="sidebar-toggle hidden lg:flex" id="sidebar-toggle-btn" title="Toggle sidebar">
            <i data-lucide="chevrons-left" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Navigation Menu -->
        <nav class="sidebar-nav">
          ${this.renderMenu(menuItems)}
        </nav>

        <!-- User Info Footer -->
        <div class="sidebar-footer">
          <div class="user-info">
            <div class="user-avatar">
              ${this.getUserInitials()}
            </div>
            <div class="user-details">
              <span class="user-name">${this.currentUser?.name || 'User'}</span>
              <span class="user-email">${this.currentUser?.email || ''}</span>
            </div>
          </div>
          <button class="logout-btn" id="logout-btn" title="Logout">
            <i data-lucide="log-out" class="w-4 h-4"></i>
          </button>
        </div>
      </aside>
    `;
  }

  /**
   * Get user initials for avatar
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
   * Mount sidebar to DOM
   * @param {string} selector
   */
  async mount(selector) {
    const container = document.querySelector(selector);
    if (!container) {
      console.error(`Sidebar container not found: ${selector}`);
      return;
    }

    const menuItems = await this.getMenuItems();
    container.innerHTML = this.render(menuItems);
    this.element = container.querySelector('.sidebar');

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
    // Toggle button
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => this.toggle());
    }

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.handleLogout());
    }

    // Menu item clicks (for SPA navigation)
    const menuItems = this.element.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
      item.addEventListener('click', (e) => this.handleMenuClick(e, item));
    });
  }

  /**
   * Handle menu item click
   * @param {Event} e
   * @param {HTMLElement} item
   */
  handleMenuClick(e, item) {
    // Remove active class from all items
    const items = this.element.querySelectorAll('.menu-item');
    items.forEach(i => i.classList.remove('menu-item-active'));

    // Add active class to clicked item
    item.classList.add('menu-item-active');

    // Update current page
    this.options.currentPage = item.dataset.page;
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
   * Toggle sidebar
   */
  toggle() {
    this.isOpen = !this.isOpen;

    if (this.element) {
      if (this.isOpen) {
        this.element.classList.remove('sidebar-collapsed');
      } else {
        this.element.classList.add('sidebar-collapsed');
      }
    }

    // Update toggle icon
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    if (toggleBtn) {
      const icon = toggleBtn.querySelector('[data-lucide]');
      if (icon) {
        icon.setAttribute('data-lucide', this.isOpen ? 'chevrons-left' : 'chevrons-right');
        if (createIcons && icons) {
          createIcons({ icons });
        }
      }
    }

    // Notify parent
    if (this.options.onToggle) {
      this.options.onToggle(!this.isOpen);
    }
  }

  /**
   * Close sidebar
   */
  close() {
    this.isOpen = false;
    if (this.element) {
      this.element.classList.add('sidebar-collapsed');
    }
  }

  /**
   * Open sidebar
   */
  open() {
    this.isOpen = true;
    if (this.element) {
      this.element.classList.remove('sidebar-collapsed');
    }
  }

  /**
   * Destroy sidebar
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
