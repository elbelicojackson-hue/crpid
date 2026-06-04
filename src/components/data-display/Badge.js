/**
 * Badge Component
 * Status badge with various styles
 */

export default class Badge {
  constructor(options = {}) {
    this.options = {
      text: '',
      variant: 'default', // 'default', 'success', 'warning', 'error', 'info'
      size: 'md', // 'sm', 'md', 'lg'
      icon: null,
      ...options
    };

    this.element = null;
  }

  /**
   * Get variant classes
   * @returns {string}
   */
  getVariantClass() {
    const variants = {
      default: 'badge-default',
      success: 'badge-success',
      warning: 'badge-warning',
      error: 'badge-error',
      info: 'badge-info',
    };

    return variants[this.options.variant] || variants.default;
  }

  /**
   * Get size classes
   * @returns {string}
   */
  getSizeClass() {
    const sizes = {
      sm: 'badge-sm',
      md: 'badge-md',
      lg: 'badge-lg',
    };

    return sizes[this.options.size] || sizes.md;
  }

  /**
   * Render badge HTML
   * @returns {string}
   */
  render() {
    const iconHTML = this.options.icon
      ? `<i data-lucide="${this.options.icon}" class="w-3 h-3"></i>`
      : '';

    return `
      <span class="badge ${this.getVariantClass()} ${this.getSizeClass()}">
        ${iconHTML}
        ${this.options.text}
      </span>
    `;
  }

  /**
   * Create badge element
   * @returns {HTMLElement}
   */
  create() {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = this.render();
    this.element = wrapper.firstElementChild;

    // Initialize Lucide icons
    if (window.lucide && window.lucide.createIcons) {
      window.lucide.createIcons();
    }

    return this.element;
  }

  /**
   * Update badge
   * @param {Object} updates
   */
  update(updates) {
    this.options = { ...this.options, ...updates };

    if (this.element) {
      const parent = this.element.parentNode;
      const newElement = this.create();

      if (parent) {
        parent.replaceChild(newElement, this.element);
      }
    }
  }

  /**
   * Destroy badge
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
