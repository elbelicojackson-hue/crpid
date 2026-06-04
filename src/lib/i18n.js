/**
 * i18n - Internationalization Manager
 * Handles language switching and translation lookup
 */

class I18n {
  constructor() {
    this.currentLocale = this.getStoredLocale() || 'en';
    this.translations = {};
    this.fallbackLocale = 'en';
  }

  /**
   * Get stored locale from localStorage
   * @returns {string} Locale code
   */
  getStoredLocale() {
    return localStorage.getItem('nexapi_lang');
  }

  /**
   * Set and persist locale
   * @param {string} locale - Locale code (en/zh)
   */
  setLocale(locale) {
    this.currentLocale = locale;
    localStorage.setItem('nexapi_lang', locale);
  }

  /**
   * Load translation file for a locale
   * @param {string} locale - Locale code
   * @returns {Promise<void>}
   */
  async loadLocale(locale) {
    if (this.translations[locale]) {
      return;
    }

    try {
      const response = await fetch(`/locales/${locale}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load locale: ${locale}`);
      }
      this.translations[locale] = await response.json();
    } catch (error) {
      console.error(`Error loading locale ${locale}:`, error);
      if (locale !== this.fallbackLocale) {
        await this.loadLocale(this.fallbackLocale);
      }
    }
  }

  /**
   * Get translation by key with nested object support
   * @param {string} key - Translation key (e.g., 'homepage.hero.title')
   * @param {Object} params - Interpolation parameters
   * @returns {string} Translated text
   */
  t(key, params = {}) {
    const keys = key.split('.');
    let value = this.translations[this.currentLocale];

    // Navigate nested object
    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        value = undefined;
        break;
      }
    }

    // Fallback to English if not found
    if (value === undefined && this.currentLocale !== this.fallbackLocale) {
      let fallbackValue = this.translations[this.fallbackLocale];
      for (const k of keys) {
        if (fallbackValue && typeof fallbackValue === 'object') {
          fallbackValue = fallbackValue[k];
        } else {
          fallbackValue = undefined;
          break;
        }
      }
      value = fallbackValue;
    }

    // Return key if still not found
    if (value === undefined) {
      console.warn(`Translation missing: ${key}`);
      return key;
    }

    // Interpolate parameters
    if (typeof value === 'string' && Object.keys(params).length > 0) {
      return this.interpolate(value, params);
    }

    return value;
  }

  /**
   * Interpolate parameters into translation string
   * @param {string} text - Text with {{placeholders}}
   * @param {Object} params - Replacement values
   * @returns {string} Interpolated text
   */
  interpolate(text, params) {
    return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return params[key] !== undefined ? params[key] : match;
    });
  }

  /**
   * Toggle between English and Chinese
   */
  toggleLanguage() {
    const newLocale = this.currentLocale === 'zh' ? 'en' : 'zh';
    this.setLocale(newLocale);
    return newLocale;
  }

  /**
   * Get current locale
   * @returns {string}
   */
  getLocale() {
    return this.currentLocale;
  }

  /**
   * Initialize i18n system - loads both locales to support seamless toggling
   * @returns {Promise<void>}
   */
  async init() {
    // Load both locales upfront so toggleLanguage works instantly
    await this.loadLocale('en');
    await this.loadLocale('zh');
  }

  /**
   * Translate all elements with data-i18n attribute
   */
  translatePage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const translation = this.t(key);
      if (translation) {
        el.innerHTML = translation;
      }
    });

    // Translate placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const translation = this.t(key);
      if (translation) {
        el.setAttribute('placeholder', translation);
      }
    });
  }
}

// Create singleton instance
const i18n = new I18n();

export default i18n;
