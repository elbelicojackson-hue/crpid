/**
 * Header Component
 * Shared header with navigation and language switcher
 */

import i18n from '../lib/i18n.js';
import toast from '../lib/toast.js';
import { createIcons, icons } from 'lucide';

export default class Header {
  constructor() {
    this.element = null;
  }

  /**
   * Render header HTML
   * @param {Object} options - Configuration options
   * @returns {string} HTML string
   */
  render(options = {}) {
    const {
      showNav = true,
      currentPage = 'homepage'
    } = options;

    return `
      <header class="border-b border-neutral-900/60 bg-slateBlack/70 backdrop-blur-md fixed top-0 w-full z-50">
        <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <a href="/pages/homepage/index.html" class="flex items-center gap-3 group">
              <div class="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/10 group-hover:scale-105 transition-transform">
                <i data-lucide="shield-alert" class="w-5.5 h-5.5 text-slateBlack stroke-[2.5]"></i>
              </div>
              <div>
                <span class="font-extrabold tracking-wider text-white text-xl font-sans">
                  NEX<span class="text-amber-400">API</span>
                </span>
                <span data-i18n="common.brand_sub" class="text-[9px] block text-neutral-500 tracking-[0.2em] uppercase -mt-1 font-mono">Gateway Pro</span>
              </div>
            </a>
          </div>

          ${showNav ? `
          <nav class="hidden md:flex items-center gap-8">
            <a href="#why-us" data-i18n="homepage.nav.why" class="text-xs font-semibold text-neutral-400 hover:text-white transition-colors tracking-wide">Why NexAPI</a>
            <a href="#transparency" data-i18n="homepage.nav.transparency" class="text-xs font-semibold text-neutral-400 hover:text-white transition-colors tracking-wide">Ledger Audit</a>
            <a href="#calculator-sec" data-i18n="homepage.nav.calc" class="text-xs font-semibold text-neutral-400 hover:text-white transition-colors tracking-wide">Pricing Matrix</a>
            <a href="#quickstart-sec" data-i18n="homepage.nav.dev" class="text-xs font-semibold text-neutral-400 hover:text-white transition-colors tracking-wide">API Docs</a>
          </nav>
          ` : ''}

          <div class="flex items-center gap-4">
            <button id="lang-switcher-btn" class="flex items-center gap-1.5 px-3.5 py-1.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-900 rounded-xl text-neutral-400 hover:text-white transition-all text-xs font-mono font-bold">
              <i data-lucide="languages" class="w-3.5 h-3.5 text-amber-400"></i>
              <span id="lang-btn-text">${i18n.getLocale() === 'zh' ? 'EN' : '中文'}</span>
            </button>
            <a href="/pages/secure-auth/index.html" data-i18n="common.console" class="px-4 py-2 bg-gradient-to-r from-amber-500/10 to-amber-600/5 hover:from-amber-500 hover:to-amber-600 border border-amber-500/30 hover:border-transparent text-amber-400 hover:text-slateBlack font-bold text-xs rounded-xl shadow-lg shadow-amber-500/5 transition-all duration-300">Console Gateway</a>
          </div>
        </div>
      </header>
    `;
  }

  /**
   * Mount header to DOM
   * @param {string} selector - Target element selector
   * @param {Object} options - Configuration options
   */
  mount(selector, options = {}) {
    const target = document.querySelector(selector);
    if (!target) {
      console.error(`Header mount target not found: ${selector}`);
      return;
    }

    target.innerHTML = this.render(options);
    this.element = target.querySelector('header');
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
    const langBtn = document.getElementById('lang-switcher-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => this.handleLanguageSwitch());
    }

    // Smooth scroll for anchor links
    const anchorLinks = this.element.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  /**
   * Handle language switch
   */
  handleLanguageSwitch() {
    const newLocale = i18n.toggleLanguage();
    const langBtnText = document.getElementById('lang-btn-text');

    if (langBtnText) {
      langBtnText.textContent = newLocale === 'zh' ? 'EN' : '中文';
    }

    // Translate page
    i18n.translatePage();

    // Show notification
    const message = i18n.t(`${this.getCurrentSection()}.notifications.lang_switch`);
    toast.show(message, 'success');

    // Emit custom event for page-specific updates
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { locale: newLocale } }));
  }

  /**
   * Get current page section for translations
   * @returns {string} Section name
   */
  getCurrentSection() {
    const path = window.location.pathname;
    if (path.includes('api-docs')) return 'api_docs';
    if (path.includes('secure-auth')) return 'secure_auth';
    return 'homepage';
  }
}
