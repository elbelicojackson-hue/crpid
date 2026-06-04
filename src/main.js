/**
 * Main Entry Point
 * Initialize shared components and i18n system
 */

import i18n from './lib/i18n.js';
import Header from './components/Header.js';
import Footer from './components/Footer.js';
import { createIcons, icons } from 'lucide';

// Initialize application
async function initApp() {
  try {
    // Load i18n translations
    await i18n.init();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    // Mount shared components if containers exist
    const headerContainer = document.getElementById('header-container');
    if (headerContainer) {
      const header = new Header();
      header.mount('#header-container', {
        showNav: true,
        currentPage: 'homepage'
      });
    }

    const footerContainer = document.getElementById('footer-container');
    if (footerContainer) {
      const footer = new Footer();
      footer.mount('#footer-container');
    }

    // Translate page
    i18n.translatePage();

    // Listen for language changes
    window.addEventListener('languageChanged', () => {
      i18n.translatePage();
    });

    console.log('✓ NexAPI Pro initialized');
  } catch (error) {
    console.error('Failed to initialize app:', error);
  }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

export { i18n };
