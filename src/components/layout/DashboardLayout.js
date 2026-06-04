/**
 * DashboardLayout Component
 * Main layout framework for dashboard pages with sidebar and top bar
 */

import Sidebar from './Sidebar.js';
import TopBar from './TopBar.js';
import { createIcons, icons } from 'lucide';

export default class DashboardLayout {
  constructor(options = {}) {
    this.options = {
      sidebarCollapsed: false,
      showBreadcrumb: true,
      currentPage: 'dashboard',
      ...options
    };

    this.sidebar = null;
    this.topBar = null;
    this.element = null;
    this.isMobile = window.innerWidth < 768;
  }

  /**
   * Render layout HTML
   * @returns {string}
   */
  render() {
    return `
      <div class="dashboard-layout min-h-screen bg-slateBlack">
        <!-- Sidebar -->
        <div id="sidebar-container"></div>

        <!-- Main Content -->
        <div class="main-content-wrapper ${this.options.sidebarCollapsed ? 'sidebar-collapsed' : ''}">
          <!-- Top Bar -->
          <div id="topbar-container"></div>

          <!-- Page Content -->
          <main class="page-content p-6 lg:p-8">
            <div id="page-content-slot"></div>
          </main>
        </div>

        <!-- Mobile Overlay -->
        <div id="mobile-overlay" class="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 hidden lg:hidden"></div>
      </div>
    `;
  }

  /**
   * Mount layout to DOM
   * @param {string} selector - Target container selector
   */
  mount(selector) {
    const container = document.querySelector(selector);
    if (!container) {
      console.error(`Layout container not found: ${selector}`);
      return;
    }

    container.innerHTML = this.render();
    this.element = container.querySelector('.dashboard-layout');

    // Mount child components
    this.sidebar = new Sidebar({
      collapsed: this.options.sidebarCollapsed,
      currentPage: this.options.currentPage,
      onToggle: (collapsed) => this.handleSidebarToggle(collapsed),
    });
    this.sidebar.mount('#sidebar-container');

    this.topBar = new TopBar({
      showBreadcrumb: this.options.showBreadcrumb,
      onMenuClick: () => this.toggleMobileSidebar(),
    });
    this.topBar.mount('#topbar-container');

    this.attachEventListeners();
    this.handleResize();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Mobile overlay click
    const overlay = document.getElementById('mobile-overlay');
    if (overlay) {
      overlay.addEventListener('click', () => this.closeMobileSidebar());
    }

    // Responsive handler
    window.addEventListener('resize', () => this.handleResize());

    // Escape key to close mobile sidebar
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isMobile && this.sidebar?.isOpen) {
        this.closeMobileSidebar();
      }
    });
  }

  /**
   * Handle sidebar toggle
   * @param {boolean} collapsed
   */
  handleSidebarToggle(collapsed) {
    const wrapper = document.querySelector('.main-content-wrapper');
    if (wrapper) {
      if (collapsed) {
        wrapper.classList.add('sidebar-collapsed');
      } else {
        wrapper.classList.remove('sidebar-collapsed');
      }
    }

    // Save state to localStorage
    localStorage.setItem('sidebar_collapsed', collapsed);
  }

  /**
   * Toggle mobile sidebar
   */
  toggleMobileSidebar() {
    if (!this.sidebar) return;

    this.sidebar.toggle();
    const overlay = document.getElementById('mobile-overlay');

    if (overlay) {
      if (this.sidebar.isOpen) {
        overlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      } else {
        overlay.classList.add('hidden');
        document.body.style.overflow = '';
      }
    }
  }

  /**
   * Close mobile sidebar
   */
  closeMobileSidebar() {
    if (!this.sidebar) return;

    this.sidebar.close();
    const overlay = document.getElementById('mobile-overlay');

    if (overlay) {
      overlay.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  /**
   * Handle window resize
   */
  handleResize() {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth < 768;

    // If switching from mobile to desktop, close mobile sidebar
    if (wasMobile && !this.isMobile) {
      this.closeMobileSidebar();
    }
  }

  /**
   * Set page content
   * @param {string|HTMLElement} content
   */
  setContent(content) {
    const slot = document.getElementById('page-content-slot');
    if (!slot) return;

    if (typeof content === 'string') {
      slot.innerHTML = content;
    } else {
      slot.innerHTML = '';
      slot.appendChild(content);
    }

    // Re-initialize icons
    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Update breadcrumb
   * @param {Array<Object>} items - Breadcrumb items
   */
  updateBreadcrumb(items) {
    if (this.topBar) {
      this.topBar.updateBreadcrumb(items);
    }
  }

  /**
   * Destroy layout
   */
  destroy() {
    if (this.sidebar) {
      this.sidebar.destroy();
    }
    if (this.topBar) {
      this.topBar.destroy();
    }
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
