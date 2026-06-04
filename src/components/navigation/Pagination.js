/**
 * Pagination Component
 * Page navigation with page size selector
 */

import { createIcons, icons } from 'lucide';

export default class Pagination {
  constructor(options = {}) {
    this.options = {
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      pageSizeOptions: [10, 20, 50, 100],
      totalItems: 0,
      onPageChange: null,
      onPageSizeChange: null,
      maxVisible: 7, // Maximum visible page buttons
      ...options
    };

    this.element = null;
  }

  /**
   * Get visible page numbers
   * @returns {Array<number|string>}
   */
  getVisiblePages() {
    const { currentPage, totalPages, maxVisible } = this.options;
    const pages = [];

    if (totalPages <= maxVisible) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show with ellipsis
      const halfVisible = Math.floor((maxVisible - 3) / 2);

      pages.push(1);

      if (currentPage > halfVisible + 2) {
        pages.push('...');
      }

      const start = Math.max(2, currentPage - halfVisible);
      const end = Math.min(totalPages - 1, currentPage + halfVisible);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - halfVisible - 1) {
        pages.push('...');
      }

      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  }

  /**
   * Get pagination info text
   * @returns {string}
   */
  getPaginationInfo() {
    const { currentPage, pageSize, totalItems } = this.options;
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalItems);

    return `Showing ${start}-${end} of ${totalItems}`;
  }

  /**
   * Render pagination HTML
   * @returns {string}
   */
  render() {
    const { currentPage, totalPages } = this.options;
    const pages = this.getVisiblePages();

    return `
      <div class="pagination">
        <!-- Pagination Info -->
        <div class="pagination-info">
          <span class="text-sm text-neutral-400">${this.getPaginationInfo()}</span>
        </div>

        <!-- Page Navigation -->
        <div class="pagination-nav">
          <!-- Previous Button -->
          <button
            class="pagination-btn ${currentPage === 1 ? 'disabled' : ''}"
            data-action="prev"
            ${currentPage === 1 ? 'disabled' : ''}
          >
            <i data-lucide="chevron-left" class="w-4 h-4"></i>
          </button>

          <!-- Page Numbers -->
          <div class="pagination-pages">
            ${pages.map(page => {
              if (page === '...') {
                return '<span class="pagination-ellipsis">...</span>';
              }

              return `
                <button
                  class="pagination-page ${page === currentPage ? 'active' : ''}"
                  data-page="${page}"
                >
                  ${page}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Next Button -->
          <button
            class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''}"
            data-action="next"
            ${currentPage === totalPages ? 'disabled' : ''}
          >
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Page Size Selector -->
        <div class="pagination-size">
          <label class="text-sm text-neutral-400">
            <select class="pagination-select" id="page-size-select">
              ${this.options.pageSizeOptions.map(size => `
                <option value="${size}" ${size === this.options.pageSize ? 'selected' : ''}>
                  ${size} / page
                </option>
              `).join('')}
            </select>
          </label>
        </div>
      </div>
    `;
  }

  /**
   * Create pagination element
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
    if (!this.element) return;

    // Page buttons
    const pageButtons = this.element.querySelectorAll('[data-page]');
    pageButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const page = parseInt(btn.dataset.page);
        this.goToPage(page);
      });
    });

    // Previous/Next buttons
    const prevBtn = this.element.querySelector('[data-action="prev"]');
    const nextBtn = this.element.querySelector('[data-action="next"]');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.goToPage(this.options.currentPage - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.goToPage(this.options.currentPage + 1));
    }

    // Page size select
    const pageSizeSelect = this.element.querySelector('#page-size-select');
    if (pageSizeSelect) {
      pageSizeSelect.addEventListener('change', (e) => {
        this.changePageSize(parseInt(e.target.value));
      });
    }
  }

  /**
   * Go to specific page
   * @param {number} page
   */
  goToPage(page) {
    if (page < 1 || page > this.options.totalPages) return;
    if (page === this.options.currentPage) return;

    this.options.currentPage = page;

    if (this.options.onPageChange) {
      this.options.onPageChange(page);
    }

    this.update();
  }

  /**
   * Change page size
   * @param {number} pageSize
   */
  changePageSize(pageSize) {
    this.options.pageSize = pageSize;
    this.options.currentPage = 1; // Reset to first page

    if (this.options.onPageSizeChange) {
      this.options.onPageSizeChange(pageSize);
    }

    this.update();
  }

  /**
   * Update pagination
   * @param {Object} updates
   */
  update(updates = {}) {
    this.options = { ...this.options, ...updates };

    if (this.element && this.element.parentNode) {
      const parent = this.element.parentNode;
      const newElement = this.create();
      parent.replaceChild(newElement, this.element);
    }
  }

  /**
   * Destroy pagination
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
