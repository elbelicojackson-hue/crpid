/**
 * Authentication Service
 * JWT management, permission checks, user session handling
 */

import api from './api.js';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.listeners = [];
  }

  /**
   * Login with credentials
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object>} User object
   */
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', { email, password });

      if (response.data && response.data.access_token) {
        api.setAuthToken(response.data.access_token);
        this.currentUser = response.data.user;
        this.saveUser(response.data.user);
        this.notifyListeners();
        return response.data.user;
      }

      throw new Error('Login failed: No token received');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Logout current user
   */
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      api.clearAuthToken();
      this.currentUser = null;
      this.clearUser();
      this.notifyListeners();
      window.location.href = '/pages/secure-auth/index.html';
    }
  }

  /**
   * Register new user
   * @param {Object} userData
   * @returns {Promise<Object>}
   */
  async register(userData) {
    try {
      // Ensure confirm_password is sent (required by backend)
      const payload = {
        email: userData.email,
        password: userData.password,
        confirm_password: userData.confirmPassword || userData.confirm_password || userData.password,
        referral_code: userData.inviteCode || userData.referral_code || '',
      };

      const response = await api.post('/auth/register', payload);

      if (response.data && response.data.access_token) {
        api.setAuthToken(response.data.access_token);
        this.currentUser = response.data.user;
        this.saveUser(response.data.user);
        this.notifyListeners();
        return response.data.user;
      }

      throw new Error('Registration failed: No token received');
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Get current authenticated user
   * @returns {Promise<Object|null>}
   */
  async getCurrentUser() {
    // Return cached user if available
    if (this.currentUser) {
      return this.currentUser;
    }

    // Try to load from localStorage
    const savedUser = this.loadUser();
    if (savedUser) {
      this.currentUser = savedUser;
      return savedUser;
    }

    // Fetch from API if token exists
    const token = api.getAuthToken();
    if (!token) {
      return null;
    }

    try {
      const response = await api.get('/users/me');
      const user = response.data ? response.data.user : response.user || response;
      this.currentUser = user;
      this.saveUser(user);
      return user;
    } catch (error) {
      console.error('Failed to fetch current user:', error);
      // Token might be invalid
      api.clearAuthToken();
      this.clearUser();
      return null;
    }
  }

  /**
   * Check if user is authenticated
   * @returns {boolean}
   */
  isAuthenticated() {
    return !!api.getAuthToken();
  }

  /**
   * Check if user has specific role
   * @param {string} role
   * @returns {Promise<boolean>}
   */
  async hasRole(role) {
    const user = await this.getCurrentUser();
    if (!user) return false;
    return user.role === role;
  }

  /**
   * Check if user has any of the specified roles
   * @param {string[]} roles
   * @returns {Promise<boolean>}
   */
  async hasAnyRole(roles) {
    const user = await this.getCurrentUser();
    if (!user) return false;
    return roles.includes(user.role);
  }

  /**
   * Check if user has permission
   * @param {string} permission
   * @returns {Promise<boolean>}
   */
  async hasPermission(permission) {
    const user = await this.getCurrentUser();
    if (!user || !user.permissions) return false;
    return user.permissions.includes(permission);
  }

  /**
   * Require authentication - redirect if not authenticated
   * @param {string} redirectUrl
   */
  async requireAuth(redirectUrl = '/pages/secure-auth/index.html') {
    const user = await this.getCurrentUser();
    if (!user) {
      window.location.href = redirectUrl;
      throw new Error('Authentication required');
    }
    return user;
  }

  /**
   * Require specific role - redirect if not authorized
   * @param {string} role
   * @param {string} redirectUrl
   */
  async requireRole(role, redirectUrl = '/pages/dashboard/index.html') {
    const user = await this.requireAuth();
    if (user.role !== role) {
      window.location.href = redirectUrl;
      throw new Error(`Role ${role} required`);
    }
    return user;
  }

  /**
   * Save user to localStorage
   * @param {Object} user
   */
  saveUser(user) {
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  /**
   * Load user from localStorage
   * @returns {Object|null}
   */
  loadUser() {
    const userData = localStorage.getItem('current_user');
    if (!userData) return null;

    try {
      return JSON.parse(userData);
    } catch (error) {
      console.error('Failed to parse user data:', error);
      return null;
    }
  }

  /**
   * Clear user from localStorage
   */
  clearUser() {
    localStorage.removeItem('current_user');
  }

  /**
   * Subscribe to auth state changes
   * @param {Function} callback
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  /**
   * Notify all listeners of auth state change
   */
  notifyListeners() {
    this.listeners.forEach(callback => {
      callback(this.currentUser);
    });
  }

  /**
   * Refresh authentication token
   * @returns {Promise<string>} New token
   */
  async refreshToken() {
    try {
      const currentToken = api.getAuthToken();
      const response = await api.post('/auth/refresh', { refresh_token: currentToken });
      const newToken = response.data ? response.data.access_token : response.token;
      if (newToken) {
        api.setAuthToken(newToken);
        return newToken;
      }
      throw new Error('Token refresh failed');
    } catch (error) {
      console.error('Token refresh error:', error);
      await this.logout();
      throw error;
    }
  }

  /**
   * Change password
   * @param {string} oldPassword
   * @param {string} newPassword
   * @returns {Promise<void>}
   */
  async changePassword(oldPassword, newPassword) {
    await api.put('/users/me/password', {
      current_password: oldPassword,
      new_password: newPassword,
    });
  }

  /**
   * Request password reset
   * @param {string} email
   * @returns {Promise<void>}
   */
  async requestPasswordReset(email) {
    await api.post('/auth/forgot-password', { email });
  }

  /**
   * Reset password with token
   * @param {string} token
   * @param {string} newPassword
   * @returns {Promise<void>}
   */
  async resetPassword(token, newPassword) {
    await api.post('/auth/reset-password', { token, newPassword });
  }
}

// Create singleton instance
const authService = new AuthService();

export default authService;
