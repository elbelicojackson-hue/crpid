/**
 * Breadcrumb Component
 * Navigation breadcrumb trail
 */

import i18n from '../../lib/i18n.js';
import { createIcons, icons } from 'lucide';

export default class Breadcrumb {
  constructor(items = []) {
    this.items = items;
    this.element = null;
  }

  /**
   * Render breadcrumb HTML
   * @returns {string}
   */
  render() {
    if (!this.items || this.items.length === 0) {
      return '<div class="breadcrumb"></div>';
    }

    let html = '<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">';

    this.items.forEach((item, index) => {
      const isLast = index === this.items.length - 1;
      const itemClass = isLast ? 'breadcrumb-item active' : 'breadcrumb-item';

      html += `<li class="${itemClass}">`;

      if (item.icon) {
        html += `<i data-lucide="${item.icon}" class="w-3.5 h-3.5"></i>`;
      }

      if (isLast || !item.href) {
        html += `<span data-i18n="${item.label}">${item.label}</span>`;
      } else {
        html += `<a href="${item.href}" data-i18n="${item.label}">${item.label}</a>`;
      }

      if (!isLast) {
        html += `<i data-lucide="chevron-right" class="breadcrumb-separator"></i>`;
      }

      html += '</li>';
    });

    html += '</ol></nav>';
    return html;
  }

  /**
   * Mount breadcrumb to DOM
   * @param {string} selector
   */
  mount(selector) {
    const container = document.querySelector(selector);
    if (!container) {
      console.error(`Breadcrumb container not found: ${selector}`);
      return;
    }

    container.innerHTML = this.render();
    this.element = container.querySelector('.breadcrumb');

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    // Translate
    i18n.translatePage();
  }

  /**
   * Update breadcrumb items
   * @param {Array<Object>} items
   */
  update(items) {
    this.items = items;

    if (this.element && this.element.parentNode) {
      this.element.parentNode.innerHTML = this.render();
      this.element = this.element.parentNode.querySelector('.breadcrumb');

      // Re-initialize icons and translations
      if (createIcons && icons) {
        createIcons({ icons });
      }
      i18n.translatePage();
    }
  }

  /**
   * Add breadcrumb item
   * @param {Object} item
   */
  add(item) {
    this.items.push(item);
    this.update(this.items);
  }

  /**
   * Remove last breadcrumb item
   */
  pop() {
    this.items.pop();
    this.update(this.items);
  }

  /**
   * Clear all breadcrumb items
   */
  clear() {
    this.items = [];
    this.update(this.items);
  }

  /**
   * Set breadcrumb items
   * @param {Array<Object>} items
   */
  set(items) {
    this.items = items;
    this.update(items);
  }

  /**
   * Destroy breadcrumb
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
