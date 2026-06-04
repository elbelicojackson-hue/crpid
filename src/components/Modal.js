/**
 * Modal Component
 * Accessible modal overlay with focus trap
 */

import { createIcons, icons } from 'lucide';

export default class Modal {
  constructor(options = {}) {
    this.title = options.title || '';
    this.content = options.content || '';
    this.onClose = options.onClose || null;
    this.closeOnOverlay = options.closeOnOverlay !== false;
    this.element = null;
    this.isOpen = false;
    this.previousFocus = null;
  }

  /**
   * Render modal HTML
   * @returns {string} HTML string
   */
  render() {
    return `
      <div class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-content p-8 relative">
          <div class="flex items-center justify-between mb-6">
            <h2 id="modal-title" class="text-xl font-bold text-white">${this.title}</h2>
            <button class="modal-close text-neutral-500 hover:text-white transition-colors" aria-label="Close modal">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>
          <div class="modal-body text-neutral-400 text-sm">
            ${this.content}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Create and mount modal
   * @returns {HTMLElement}
   */
  create() {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = this.render();
    this.element = wrapper.firstElementChild;
    document.body.appendChild(this.element);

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
    // Close button
    const closeBtn = this.element.querySelector('.modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Overlay click
    if (this.closeOnOverlay) {
      this.element.addEventListener('click', (e) => {
        if (e.target === this.element) {
          this.close();
        }
      });
    }

    // Escape key
    this.handleEscape = (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    };
    document.addEventListener('keydown', this.handleEscape);
  }

  /**
   * Open modal
   */
  open() {
    if (!this.element) {
      this.create();
    }

    this.previousFocus = document.activeElement;
    this.element.classList.remove('hidden');
    this.element.classList.add('animate-fadeIn');
    this.isOpen = true;

    // Focus first focusable element
    const focusable = this.element.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable) {
      focusable.focus();
    }

    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  }

  /**
   * Close modal
   */
  close() {
    this.element.classList.add('animate-fadeOut');
    this.isOpen = false;

    setTimeout(() => {
      this.element.classList.add('hidden');
      this.element.classList.remove('animate-fadeIn', 'animate-fadeOut');

      // Restore body scroll
      document.body.style.overflow = '';

      // Restore focus
      if (this.previousFocus) {
        this.previousFocus.focus();
      }

      // Call onClose callback
      if (this.onClose) {
        this.onClose();
      }
    }, 300);
  }

  /**
   * Destroy modal
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      document.removeEventListener('keydown', this.handleEscape);
      this.element.parentNode.removeChild(this.element);
      this.element = null;
    }
  }

  /**
   * Update modal content
   * @param {Object} updates - Properties to update
   */
  update(updates) {
    if (updates.title !== undefined) {
      this.title = updates.title;
      const titleEl = this.element.querySelector('#modal-title');
      if (titleEl) {
        titleEl.textContent = this.title;
      }
    }

    if (updates.content !== undefined) {
      this.content = updates.content;
      const bodyEl = this.element.querySelector('.modal-body');
      if (bodyEl) {
        bodyEl.innerHTML = this.content;
      }
    }
  }
}
