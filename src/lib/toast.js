/**
 * Toast Notification System
 * Display temporary notifications to users
 */

import { generateId } from './utils.js';
import { createIcons, icons } from 'lucide';

class ToastManager {
  constructor() {
    this.container = null;
    this.init();
  }

  /**
   * Initialize toast container
   */
  init() {
    this.container = document.getElementById('toast-container');

    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'fixed top-6 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none';
      document.body.appendChild(this.container);
    }
  }

  /**
   * Show toast notification
   * @param {string} message - Message to display
   * @param {string} type - Toast type (success/error/info)
   * @param {number} duration - Duration in milliseconds
   */
  show(message, type = 'success', duration = 4000) {
    const toast = this.createToast(message, type);
    this.container.appendChild(toast);

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    // Animate in
    setTimeout(() => {
      toast.classList.remove('translate-y-4', 'opacity-0');
    }, 10);

    // Auto remove
    if (duration > 0) {
      setTimeout(() => {
        this.remove(toast);
      }, duration);
    }

    return toast;
  }

  /**
   * Create toast element
   * @param {string} message - Message text
   * @param {string} type - Toast type
   * @returns {HTMLElement} Toast element
   */
  createToast(message, type) {
    const toast = document.createElement('div');
    const toastId = generateId();
    toast.id = `toast-${toastId}`;

    let icon = 'check-circle';
    let colorClass = 'border-emerald-500/30 bg-emerald-950/20 text-emeraldAccent';

    if (type === 'error') {
      icon = 'alert-triangle';
      colorClass = 'border-rose-500/30 bg-rose-950/20 text-rose-400';
    } else if (type === 'info') {
      icon = 'info';
      colorClass = 'border-sky-500/30 bg-sky-950/20 text-sky-400';
    }

    toast.className = `flex items-center gap-3 px-4 py-3 border rounded-xl text-xs font-medium backdrop-blur-md shadow-2xl transition-all duration-300 translate-y-4 opacity-0 pointer-events-auto ${colorClass}`;
    toast.innerHTML = `
      <i data-lucide="${icon}" class="w-4 h-4 shrink-0"></i>
      <div class="flex-grow">${message}</div>
    `;

    return toast;
  }

  /**
   * Remove toast
   * @param {HTMLElement} toast - Toast element
   */
  remove(toast) {
    toast.classList.add('translate-y-4', 'opacity-0');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }

  /**
   * Clear all toasts
   */
  clear() {
    while (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild);
    }
  }
}

// Create singleton instance
const toast = new ToastManager();

export default toast;
