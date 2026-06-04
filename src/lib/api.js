/**
 * API Client
 * HTTP client with interceptors, error handling, and authentication
 */

import toast from './toast.js';

class APIClient {
  constructor(baseURL = '/api/v1') {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  /**
   * Get authentication token
   * @returns {string|null}
   */
  getAuthToken() {
    return localStorage.getItem('auth_token');
  }

  /**
   * Set authentication token
   * @param {string} token
   */
  setAuthToken(token) {
    localStorage.setItem('auth_token', token);
  }

  /**
   * Clear authentication token
   */
  clearAuthToken() {
    localStorage.removeItem('auth_token');
  }

  /**
   * Build headers with authentication
   * @param {Object} customHeaders
   * @returns {Object}
   */
  buildHeaders(customHeaders = {}) {
    const headers = { ...this.defaultHeaders, ...customHeaders };

    const token = this.getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Handle API response
   * @param {Response} response
   * @returns {Promise<any>}
   */
  async handleResponse(response) {
    const contentType = response.headers.get('content-type');
    const isJSON = contentType && contentType.includes('application/json');

    let data;
    if (isJSON) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      const error = new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  /**
   * Handle API error
   * @param {Error} error
   */
  handleError(error) {
    console.error('API Error:', error);

    if (error.status === 401) {
      // Unauthorized - redirect to login
      this.clearAuthToken();
      window.location.href = '/pages/secure-auth/index.html';
      return;
    }

    if (error.status === 403) {
      toast.show('Access denied. Insufficient permissions.', 'error');
      return;
    }

    if (error.status === 404) {
      toast.show('Resource not found', 'error');
      return;
    }

    if (error.status >= 500) {
      toast.show('Server error. Please try again later.', 'error');
      return;
    }

    // Generic error
    toast.show(error.message || 'An error occurred', 'error');
  }

  /**
   * Make HTTP request
   * @param {string} method
   * @param {string} endpoint
   * @param {Object} options
   * @returns {Promise<any>}
   */
  async request(method, endpoint, options = {}) {
    const { body, headers, params, ...fetchOptions } = options;

    // Build URL with query params
    let url = `${this.baseURL}${endpoint}`;
    if (params) {
      const searchParams = new URLSearchParams(params);
      url += `?${searchParams.toString()}`;
    }

    // Build request config
    const config = {
      method,
      headers: this.buildHeaders(headers),
      ...fetchOptions,
    };

    // Add body for non-GET requests
    if (body && method !== 'GET') {
      config.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    try {
      const response = await fetch(url, config);
      return await this.handleResponse(response);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  /**
   * GET request
   * @param {string} endpoint
   * @param {Object} options
   * @returns {Promise<any>}
   */
  async get(endpoint, options = {}) {
    return this.request('GET', endpoint, options);
  }

  /**
   * POST request
   * @param {string} endpoint
   * @param {Object} body
   * @param {Object} options
   * @returns {Promise<any>}
   */
  async post(endpoint, body, options = {}) {
    return this.request('POST', endpoint, { ...options, body });
  }

  /**
   * PUT request
   * @param {string} endpoint
   * @param {Object} body
   * @param {Object} options
   * @returns {Promise<any>}
   */
  async put(endpoint, body, options = {}) {
    return this.request('PUT', endpoint, { ...options, body });
  }

  /**
   * PATCH request
   * @param {string} endpoint
   * @param {Object} body
   * @param {Object} options
   * @returns {Promise<any>}
   */
  async patch(endpoint, body, options = {}) {
    return this.request('PATCH', endpoint, { ...options, body });
  }

  /**
   * DELETE request
   * @param {string} endpoint
   * @param {Object} options
   * @returns {Promise<any>}
   */
  async delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, options);
  }

  /**
   * Upload file
   * @param {string} endpoint
   * @param {File} file
   * @param {Object} options
   * @returns {Promise<any>}
   */
  async upload(endpoint, file, options = {}) {
    const formData = new FormData();
    formData.append('file', file);

    const headers = this.buildHeaders();
    delete headers['Content-Type']; // Let browser set multipart boundary

    return this.request('POST', endpoint, {
      ...options,
      body: formData,
      headers,
    });
  }

  /**
   * Download file
   * @param {string} endpoint
   * @param {string} filename
   * @param {Object} options
   */
  async download(endpoint, filename, options = {}) {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'GET',
        headers: this.buildHeaders(),
        ...options,
      });

      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.show('File downloaded successfully', 'success');
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }
}

// Create singleton instance
const api = new APIClient();

export default api;
