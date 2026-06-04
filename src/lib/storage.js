/**
 * Local Storage Wrapper
 * Type-safe storage with expiration support
 */

class Storage {
  constructor(prefix = 'nexapi_') {
    this.prefix = prefix;
  }

  /**
   * Generate prefixed key
   * @param {string} key
   * @returns {string}
   */
  getKey(key) {
    return `${this.prefix}${key}`;
  }

  /**
   * Set item in storage
   * @param {string} key
   * @param {any} value
   * @param {number} expiresIn - Expiration in milliseconds
   */
  set(key, value, expiresIn = null) {
    const prefixedKey = this.getKey(key);
    const item = {
      value,
      timestamp: Date.now(),
      expires: expiresIn ? Date.now() + expiresIn : null,
    };

    try {
      localStorage.setItem(prefixedKey, JSON.stringify(item));
    } catch (error) {
      console.error('Storage set error:', error);
    }
  }

  /**
   * Get item from storage
   * @param {string} key
   * @param {any} defaultValue
   * @returns {any}
   */
  get(key, defaultValue = null) {
    const prefixedKey = this.getKey(key);

    try {
      const itemStr = localStorage.getItem(prefixedKey);
      if (!itemStr) {
        return defaultValue;
      }

      const item = JSON.parse(itemStr);

      // Check expiration
      if (item.expires && Date.now() > item.expires) {
        this.remove(key);
        return defaultValue;
      }

      return item.value;
    } catch (error) {
      console.error('Storage get error:', error);
      return defaultValue;
    }
  }

  /**
   * Remove item from storage
   * @param {string} key
   */
  remove(key) {
    const prefixedKey = this.getKey(key);
    localStorage.removeItem(prefixedKey);
  }

  /**
   * Clear all items with prefix
   */
  clear() {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        localStorage.removeItem(key);
      }
    });
  }

  /**
   * Check if key exists and is not expired
   * @param {string} key
   * @returns {boolean}
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Get all keys with prefix
   * @returns {Array<string>}
   */
  keys() {
    const keys = Object.keys(localStorage);
    return keys
      .filter(key => key.startsWith(this.prefix))
      .map(key => key.replace(this.prefix, ''));
  }

  /**
   * Get storage size in bytes
   * @returns {number}
   */
  getSize() {
    let size = 0;
    const keys = this.keys();

    keys.forEach(key => {
      const prefixedKey = this.getKey(key);
      const item = localStorage.getItem(prefixedKey);
      if (item) {
        size += item.length + prefixedKey.length;
      }
    });

    return size;
  }

  /**
   * Get storage size in human-readable format
   * @returns {string}
   */
  getSizeFormatted() {
    const bytes = this.getSize();
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }

  /**
   * Set object property
   * @param {string} key
   * @param {string} prop
   * @param {any} value
   */
  setProperty(key, prop, value) {
    const obj = this.get(key, {});
    obj[prop] = value;
    this.set(key, obj);
  }

  /**
   * Get object property
   * @param {string} key
   * @param {string} prop
   * @param {any} defaultValue
   * @returns {any}
   */
  getProperty(key, prop, defaultValue = null) {
    const obj = this.get(key, {});
    return obj[prop] !== undefined ? obj[prop] : defaultValue;
  }

  /**
   * Increment numeric value
   * @param {string} key
   * @param {number} amount
   * @returns {number} New value
   */
  increment(key, amount = 1) {
    const current = this.get(key, 0);
    const newValue = current + amount;
    this.set(key, newValue);
    return newValue;
  }

  /**
   * Decrement numeric value
   * @param {string} key
   * @param {number} amount
   * @returns {number} New value
   */
  decrement(key, amount = 1) {
    return this.increment(key, -amount);
  }

  /**
   * Push item to array
   * @param {string} key
   * @param {any} item
   */
  push(key, item) {
    const arr = this.get(key, []);
    arr.push(item);
    this.set(key, arr);
  }

  /**
   * Remove item from array
   * @param {string} key
   * @param {Function} predicate
   */
  removeFromArray(key, predicate) {
    const arr = this.get(key, []);
    const filtered = arr.filter(item => !predicate(item));
    this.set(key, filtered);
  }

  /**
   * Set with callback
   * @param {string} key
   * @param {Function} callback
   */
  update(key, callback) {
    const current = this.get(key);
    const updated = callback(current);
    this.set(key, updated);
  }
}

// Create singleton instance
const storage = new Storage();

export default storage;
