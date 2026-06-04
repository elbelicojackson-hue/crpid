/**
 * CodeBlock Component
 * Syntax-highlighted code display with copy functionality
 */

import { copyToClipboard } from '../lib/utils.js';
import toast from '../lib/toast.js';
import i18n from '../lib/i18n.js';
import { createIcons, icons } from 'lucide';

export default class CodeBlock {
  constructor(options = {}) {
    this.code = options.code || '';
    this.language = options.language || 'bash';
    this.showLineNumbers = options.showLineNumbers !== false;
    this.element = null;
  }

  /**
   * Render code block HTML
   * @returns {string} HTML string
   */
  render() {
    const lines = this.code.split('\n');
    const codeContent = this.showLineNumbers
      ? lines.map((line, i) => `<span class="line"><span class="line-number">${i + 1}</span>${this.escapeHTML(line)}</span>`).join('\n')
      : this.escapeHTML(this.code);

    return `
      <div class="code-block">
        <div class="code-block-header">
          <span class="text-xs font-mono text-neutral-500">${this.language}</span>
          <button class="copy-btn flex items-center gap-1 text-neutral-500 hover:text-white transition-colors text-xs">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            <span data-i18n="homepage.quickstart.copy">Copy</span>
          </button>
        </div>
        <div class="code-block-content">
          <pre><code class="language-${this.language}">${codeContent}</code></pre>
        </div>
      </div>
    `;
  }

  /**
   * Create code block element
   * @returns {HTMLElement}
   */
  create() {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = this.render();
    this.element = wrapper.firstElementChild;
    this.attachEventListeners();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    return this.element;
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    const copyBtn = this.element.querySelector('.copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.handleCopy());
    }
  }

  /**
   * Handle copy button click
   */
  async handleCopy() {
    const success = await copyToClipboard(this.code);
    if (success) {
      const message = i18n.t('homepage.notifications.copied');
      toast.show(message, 'success');
    } else {
      toast.show('Failed to copy code', 'error');
    }
  }

  /**
   * Escape HTML characters
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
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

  /**
   * Update code content
   * @param {string} code - New code content
   */
  updateCode(code) {
    this.code = code;
    if (this.element) {
      const codeContent = this.element.querySelector('code');
      if (codeContent) {
        codeContent.textContent = code;
      }
    }
  }
}
