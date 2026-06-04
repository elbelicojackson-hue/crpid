/**
 * DataTable Component
 * Advanced data table with sorting, filtering, and pagination
 */

import Pagination from '../navigation/Pagination.js';
import Badge from './Badge.js';
import { createIcons, icons } from 'lucide';

export default class DataTable {
  constructor(options = {}) {
    this.options = {
      columns: [],
      data: [],
      sortable: true,
      filterable: false,
      pagination: true,
      pageSize: 10,
      selectable: false,
      emptyMessage: 'No data available',
      loading: false,
      onSort: null,
      onSelect: null,
      onRowClick: null,
      ...options
    };

    this.element = null;
    this.pagination = null;
    this.sortColumn = null;
    this.sortDirection = 'asc';
    this.selectedRows = new Set();
    this.currentPage = 1;
  }

  /**
   * Get sorted data
   * @returns {Array}
   */
  getSortedData() {
    if (!this.sortColumn) {
      return this.options.data;
    }

    const data = [...this.options.data];
    const column = this.options.columns.find(col => col.key === this.sortColumn);

    return data.sort((a, b) => {
      let aVal = a[this.sortColumn];
      let bVal = b[this.sortColumn];

      // Custom sort function
      if (column && column.sortFn) {
        return column.sortFn(aVal, bVal, this.sortDirection);
      }

      // Default sorting
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      const result = aVal < bVal ? -1 : 1;
      return this.sortDirection === 'asc' ? result : -result;
    });
  }

  /**
   * Get paginated data
   * @returns {Array}
   */
  getPaginatedData() {
    const sortedData = this.getSortedData();

    if (!this.options.pagination) {
      return sortedData;
    }

    const start = (this.currentPage - 1) * this.options.pageSize;
    const end = start + this.options.pageSize;

    return sortedData.slice(start, end);
  }

  /**
   * Render table header
   * @returns {string}
   */
  renderHeader() {
    return `
      <thead class="data-table-header">
        <tr>
          ${this.options.selectable ? `
            <th class="data-table-cell-checkbox">
              <input
                type="checkbox"
                class="data-table-checkbox"
                id="select-all"
                ${this.selectedRows.size === this.options.data.length ? 'checked' : ''}
              />
            </th>
          ` : ''}
          ${this.options.columns.map(col => `
            <th
              class="data-table-header-cell ${col.sortable !== false && this.options.sortable ? 'sortable' : ''}"
              data-key="${col.key}"
              style="${col.width ? `width: ${col.width}` : ''}"
            >
              <div class="data-table-header-content">
                <span>${col.label}</span>
                ${col.sortable !== false && this.options.sortable ? `
                  <span class="sort-icon ${this.sortColumn === col.key ? 'active' : ''}">
                    <i data-lucide="${this.getSortIcon(col.key)}" class="w-3.5 h-3.5"></i>
                  </span>
                ` : ''}
              </div>
            </th>
          `).join('')}
        </tr>
      </thead>
    `;
  }

  /**
   * Get sort icon for column
   * @param {string} key
   * @returns {string}
   */
  getSortIcon(key) {
    if (this.sortColumn !== key) return 'chevrons-up-down';
    return this.sortDirection === 'asc' ? 'chevron-up' : 'chevron-down';
  }

  /**
   * Render table body
   * @returns {string}
   */
  renderBody() {
    const data = this.getPaginatedData();

    if (data.length === 0) {
      return `
        <tbody>
          <tr>
            <td colspan="${this.options.columns.length + (this.options.selectable ? 1 : 0)}" class="data-table-empty">
              <div class="empty-state">
                <i data-lucide="inbox" class="w-12 h-12 text-neutral-600 mb-2"></i>
                <p class="text-neutral-400">${this.options.emptyMessage}</p>
              </div>
            </td>
          </tr>
        </tbody>
      `;
    }

    return `
      <tbody class="data-table-body">
        ${data.map((row, index) => `
          <tr
            class="data-table-row ${this.selectedRows.has(row.id) ? 'selected' : ''}"
            data-id="${row.id}"
            data-index="${index}"
          >
            ${this.options.selectable ? `
              <td class="data-table-cell-checkbox">
                <input
                  type="checkbox"
                  class="data-table-checkbox row-checkbox"
                  value="${row.id}"
                  ${this.selectedRows.has(row.id) ? 'checked' : ''}
                />
              </td>
            ` : ''}
            ${this.options.columns.map(col => `
              <td class="data-table-cell" data-key="${col.key}">
                ${this.renderCell(row, col)}
              </td>
            `).join('')}
          </tr>
        `).join('')}
      </tbody>
    `;
  }

  /**
   * Render table cell content
   * @param {Object} row
   * @param {Object} column
   * @returns {string}
   */
  renderCell(row, column) {
    const value = row[column.key];

    // Custom renderer
    if (column.render) {
      return column.render(value, row);
    }

    // Default rendering
    if (value === null || value === undefined) {
      return '<span class="text-neutral-600">-</span>';
    }

    return String(value);
  }

  /**
   * Render table HTML
   * @returns {string}
   */
  render() {
    return `
      <div class="data-table-container">
        ${this.options.loading ? `
          <div class="data-table-loading">
            <div class="spinner"></div>
            <p class="text-sm text-neutral-400 mt-2">Loading...</p>
          </div>
        ` : ''}

        <div class="data-table-wrapper ${this.options.loading ? 'loading' : ''}">
          <table class="data-table">
            ${this.renderHeader()}
            ${this.renderBody()}
          </table>
        </div>

        ${this.options.pagination ? '<div id="pagination-container"></div>' : ''}
      </div>
    `;
  }

  /**
   * Create table element
   * @returns {HTMLElement}
   */
  create() {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = this.render();
    this.element = wrapper.firstElementChild;

    this.attachEventListeners();

    // Create pagination
    if (this.options.pagination) {
      const totalPages = Math.ceil(this.options.data.length / this.options.pageSize);

      this.pagination = new Pagination({
        currentPage: this.currentPage,
        totalPages,
        pageSize: this.options.pageSize,
        totalItems: this.options.data.length,
        onPageChange: (page) => this.handlePageChange(page),
        onPageSizeChange: (size) => this.handlePageSizeChange(size),
      });

      const paginationContainer = this.element.querySelector('#pagination-container');
      if (paginationContainer) {
        paginationContainer.appendChild(this.pagination.create());
      }
    }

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

    // Sort headers
    const sortHeaders = this.element.querySelectorAll('.sortable');
    sortHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const key = header.dataset.key;
        this.handleSort(key);
      });
    });

    // Select all checkbox
    const selectAll = this.element.querySelector('#select-all');
    if (selectAll) {
      selectAll.addEventListener('change', (e) => {
        this.handleSelectAll(e.target.checked);
      });
    }

    // Row checkboxes
    const rowCheckboxes = this.element.querySelectorAll('.row-checkbox');
    rowCheckboxes.forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        this.handleRowSelect(e.target.value, e.target.checked);
      });
    });

    // Row clicks
    const rows = this.element.querySelectorAll('.data-table-row');
    rows.forEach(row => {
      row.addEventListener('click', (e) => {
        if (!e.target.closest('.data-table-checkbox')) {
          this.handleRowClick(row);
        }
      });
    });
  }

  /**
   * Handle column sort
   * @param {string} key
   */
  handleSort(key) {
    if (this.sortColumn === key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = key;
      this.sortDirection = 'asc';
    }

    if (this.options.onSort) {
      this.options.onSort(key, this.sortDirection);
    }

    this.update();
  }

  /**
   * Handle select all
   * @param {boolean} checked
   */
  handleSelectAll(checked) {
    if (checked) {
      this.options.data.forEach(row => this.selectedRows.add(row.id));
    } else {
      this.selectedRows.clear();
    }

    if (this.options.onSelect) {
      this.options.onSelect(Array.from(this.selectedRows));
    }

    this.update();
  }

  /**
   * Handle row select
   * @param {string} id
   * @param {boolean} checked
   */
  handleRowSelect(id, checked) {
    if (checked) {
      this.selectedRows.add(id);
    } else {
      this.selectedRows.delete(id);
    }

    if (this.options.onSelect) {
      this.options.onSelect(Array.from(this.selectedRows));
    }

    this.update();
  }

  /**
   * Handle row click
   * @param {HTMLElement} row
   */
  handleRowClick(row) {
    const index = parseInt(row.dataset.index);
    const data = this.getPaginatedData();
    const rowData = data[index];

    if (this.options.onRowClick && rowData) {
      this.options.onRowClick(rowData);
    }
  }

  /**
   * Handle page change
   * @param {number} page
   */
  handlePageChange(page) {
    this.currentPage = page;
    this.update();
  }

  /**
   * Handle page size change
   * @param {number} size
   */
  handlePageSizeChange(size) {
    this.options.pageSize = size;
    this.currentPage = 1;
    this.update();
  }

  /**
   * Update table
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
   * Get selected rows
   * @returns {Array}
   */
  getSelectedRows() {
    return this.options.data.filter(row => this.selectedRows.has(row.id));
  }

  /**
   * Clear selection
   */
  clearSelection() {
    this.selectedRows.clear();
    this.update();
  }

  /**
   * Destroy table
   */
  destroy() {
    if (this.pagination) {
      this.pagination.destroy();
    }
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
