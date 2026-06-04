/**
 * Footer Component
 * Shared footer across all pages
 */

export default class Footer {
  constructor() {
    this.element = null;
  }

  /**
   * Render footer HTML
   * @returns {string} HTML string
   */
  render() {
    return `
      <footer class="border-t border-neutral-900 py-12 text-center text-[10px] text-neutral-600 font-mono relative z-20">
        <p>&copy; 2026 NexAPI Gateway Pro. Verified Sovereign Ledger Network. All Rights Reserved.</p>
      </footer>
    `;
  }

  /**
   * Mount footer to DOM
   * @param {string} selector - Target element selector
   */
  mount(selector) {
    const target = document.querySelector(selector);
    if (!target) {
      console.error(`Footer mount target not found: ${selector}`);
      return;
    }

    target.innerHTML = this.render();
    this.element = target.querySelector('footer');
  }
}
