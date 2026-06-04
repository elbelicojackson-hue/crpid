/**
 * StatCard Component
 * Statistical card for displaying key metrics with trend indicators
 */

import { createIcons, icons } from 'lucide';

export default class StatCard {
  constructor(options = {}) {
    this.options = {
      title: '',
      value: '',
      change: null,
      trend: 'neutral', // 'up', 'down', 'neutral'
      icon: 'activity',
      iconColor: 'amber',
      format: 'number', // 'number', 'currency', 'percentage'
      ...options
    };

    this.element = null;
  }

  /**
   * Format value based on type
   * @param {any} value
   * @returns {string}
   */
  formatValue(value) {
    switch (this.options.format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(value);

      case 'percentage':
        return `${value}%`;

      case 'number':
      default:
        if (typeof value === 'number') {
          return new Intl.NumberFormat('en-US').format(value);
        }
        return value;
    }
  }

  /**
   * Get trend indicator HTML
   * @returns {string}
   */
  getTrendHTML() {
    if (!this.options.change) return '';

    const isPositive = this.options.trend === 'up';
    const isNegative = this.options.trend === 'down';

    const colorClass = isPositive
      ? 'text-emerald-400'
      : isNegative
      ? 'text-red-400'
      : 'text-neutral-400';

    const icon = isPositive
      ? 'arrow-up-right'
      : isNegative
      ? 'arrow-down-right'
      : 'minus';

    return `
      <p class="text-xs ${colorClass} mt-1 flex items-center gap-1">
        <i data-lucide="${icon}" class="w-3 h-3"></i>
        <span>${this.options.change}</span>
      </p>
    `;
  }

  /**
   * Get icon color class
   * @returns {string}
   */
  getIconColorClass() {
    const colors = {
      amber: 'bg-amber-500/10 text-amber-400',
      emerald: 'bg-emerald-500/10 text-emeraldAccent',
      sky: 'bg-sky-500/10 text-skyBlue',
      indigo: 'bg-indigo-500/10 text-indigo-400',
      red: 'bg-red-500/10 text-red-400',
    };

    return colors[this.options.iconColor] || colors.amber;
  }

  /**
   * Render stat card HTML
   * @returns {string}
   */
  render() {
    return `
      <div class="stat-card">
        <div class="stat-card-header">
          <span class="stat-card-title">${this.options.title}</span>
          <div class="stat-card-icon ${this.getIconColorClass()}">
            <i data-lucide="${this.options.icon}" class="w-4 h-4"></i>
          </div>
        </div>
        <h3 class="stat-card-value">${this.formatValue(this.options.value)}</h3>
        ${this.getTrendHTML()}
      </div>
    `;
  }

  /**
   * Create stat card element
   * @returns {HTMLElement}
   */
  create() {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = this.render();
    this.element = wrapper.firstElementChild;

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    return this.element;
  }

  /**
   * Update stat card data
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
   * Destroy stat card
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
