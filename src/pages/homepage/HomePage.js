/**
 * HomePage Module
 * Homepage-specific interactions and animations
 */

import i18n from '../../lib/i18n.js';
import { smoothScrollTo } from '../../lib/utils.js';
import CodeBlock from '../../components/CodeBlock.js';
import toast from '../../lib/toast.js';
import CinematicBackground from '../../components/CinematicBackground.js';
import { createIcons, icons } from 'lucide';

class HomePage {
  constructor() {
    this.background = null;
    this.currentCodeTab = 'curl';
    this.init();
  }

  /**
   * Initialize homepage
   */
  async init() {
    // Wait for i18n to load
    await i18n.init();

    // Setup cinematic background
    this.setupCinematicBackground();

    // Setup header navigation
    this.setupHeaderNavigation();

    // Setup smooth scroll
    this.setupSmoothScroll();

    // Setup calculator
    this.setupCalculator();

    // Setup code block
    this.setupCodeBlock();

    // Setup sync button
    this.setupSyncButton();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    console.log('✓ HomePage initialized');
  }

  /**
   * Setup cinematic background
   */
  setupCinematicBackground() {
    this.background = new CinematicBackground({
      showVignette: true,
      mouseRadius: 250
    });
    this.background.init();
  }

  /**
   * Setup header navigation
   */
  setupHeaderNavigation() {
    // Language switcher
    const langBtn = document.getElementById('lang-switcher-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const newLocale = i18n.toggleLanguage();
        const langText = document.getElementById('lang-btn-text');
        if (langText) {
          langText.textContent = newLocale === 'zh' ? 'EN' : '中文';
        }
        i18n.translatePage();
        toast.show(i18n.t('homepage.notifications.lang_switch'), 'success');
      });
    }
  }

  /**
   * Setup smooth scroll for anchor links
   */
  setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('href');
        smoothScrollTo(target, 80);
      });
    });
  }

  /**
   * Setup pricing calculator
   */
  setupCalculator() {
    const slider = document.getElementById('token-slider');
    if (!slider) return;

    slider.addEventListener('input', (e) => this.updateCalculator(parseInt(e.target.value)));

    // Initial calculation
    this.updateCalculator(50);
  }

  /**
   * Update calculator values
   * @param {number} tokenMillions - Token count in millions
   */
  updateCalculator(tokenMillions) {
    const tokenDisplay = document.getElementById('token-val-display');
    const baseCost = document.getElementById('pricing-base-cost');
    const nexMargin = document.getElementById('pricing-nex-margin');
    const legacyCost = document.getElementById('legacy-cost-box');
    const nexCost = document.getElementById('nex-cost-box');
    const savings = document.getElementById('savings-val-box');

    if (!tokenDisplay) return;

    // Display token value
    tokenDisplay.textContent = `${tokenMillions}M Tokens`;

    // Calculate costs (assuming $2.50 per million tokens)
    const basePrice = tokenMillions * 2.50;
    const nexFee = basePrice * 0.025;
    const nexTotal = basePrice + nexFee;
    const legacyTotal = basePrice * 2; // 2x markup
    const savedAmount = legacyTotal - nexTotal;

    // Update displays
    if (baseCost) baseCost.textContent = `$${basePrice.toFixed(2)}`;
    if (nexMargin) nexMargin.textContent = `$${nexFee.toFixed(2)}`;
    if (legacyCost) legacyCost.textContent = `$${legacyTotal.toFixed(2)}`;
    if (nexCost) nexCost.textContent = `$${nexTotal.toFixed(2)}`;
    if (savings) savings.textContent = `$${savedAmount.toFixed(2)}`;
  }

  /**
   * Setup code block with tabs
   */
  setupCodeBlock() {
    const container = document.getElementById('code-block-container');
    if (!container) return;

    const codeExamples = {
      curl: `curl https://api.nexapi.pro/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk-nex-yourtoken" \\
  -d '{
    "model": "claude-3-5-sonnet",
    "messages": [{"role": "user", "content": "Hello"}]
  }'`,
      python: `from anthropic import Anthropic

client = Anthropic(
    base_url="https://api.nexapi.pro/v1",
    api_key="sk-nex-yourtoken"
)

response = client.messages.create(
    model="claude-3-5-sonnet",
    messages=[{"role": "user", "content": "Hello"}]
)`,
      node: `import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  baseURL: 'https://api.nexapi.pro/v1',
  apiKey: 'sk-nex-yourtoken'
});

const response = await client.messages.create({
  model: 'claude-3-5-sonnet',
  messages: [{ role: 'user', content: 'Hello' }]
});`
    };

    // Create tabs
    const tabsHTML = `
      <div class="bg-cardObsidian border border-neutral-900 rounded-3xl overflow-hidden">
        <div class="flex items-center justify-between px-6 h-12 bg-neutral-950/40 border-b border-neutral-900/60">
          <div class="flex gap-2" id="code-tabs">
            <button class="code-tab-btn active" data-tab="curl">cURL</button>
            <button class="code-tab-btn" data-tab="python">Python</button>
            <button class="code-tab-btn" data-tab="node">Node.js</button>
          </div>
          <button id="copy-code-btn" class="flex items-center gap-1 text-neutral-500 hover:text-white transition-colors text-xs">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            <span data-i18n="homepage.quickstart.copy">Copy</span>
          </button>
        </div>
        <div class="p-6 overflow-x-auto" id="code-content-area"></div>
      </div>
    `;

    container.innerHTML = tabsHTML;

    // Setup tab switching
    const tabs = container.querySelectorAll('.code-tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.currentCodeTab = tab.dataset.tab;
        this.updateCodeContent(codeExamples[this.currentCodeTab]);
      });
    });

    // Setup copy button
    const copyBtn = container.querySelector('#copy-code-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyCode(codeExamples[this.currentCodeTab]));
    }

    // Initialize with curl
    this.updateCodeContent(codeExamples.curl);

    // Re-initialize icons
    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Update code content
   * @param {string} code
   */
  updateCodeContent(code) {
    const contentArea = document.getElementById('code-content-area');
    if (!contentArea) return;

    contentArea.innerHTML = `<pre class="text-neutral-300 text-xs leading-relaxed font-mono">${this.escapeHTML(code)}</pre>`;
  }

  /**
   * Copy code to clipboard
   * @param {string} code
   */
  async copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      toast.show(i18n.t('homepage.notifications.copied'), 'success');
    } catch (error) {
      // Fallback
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      toast.show(i18n.t('homepage.notifications.copied'), 'success');
    }
  }

  /**
   * Setup sync button
   */
  setupSyncButton() {
    const syncBtn = document.getElementById('sync-btn');
    if (!syncBtn) return;

    syncBtn.addEventListener('click', () => {
      const icon = syncBtn.querySelector('[data-lucide="refresh-cw"]');
      if (icon) {
        icon.classList.add('animate-spin');
        setTimeout(() => {
          icon.classList.remove('animate-spin');
          toast.show(i18n.t('homepage.notifications.sync'), 'success');
          if (createIcons && icons) {
            createIcons({ icons });
          }
        }, 1000);
      }
    });
  }

  /**
   * Escape HTML
   * @param {string} text
   * @returns {string}
   */
  escapeHTML(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new HomePage());
} else {
  new HomePage();
}

export default HomePage;
