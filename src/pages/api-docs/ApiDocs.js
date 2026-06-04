/**
 * ApiDocs Module
 * API documentation page with interactive navigation and code examples
 */

import i18n from '../../lib/i18n.js';
import toast from '../../lib/toast.js';
import CodeBlock from '../../components/CodeBlock.js';
import { createIcons, icons } from 'lucide';

class ApiDocs {
  constructor() {
    this.currentSection = 'introduction';
    this.sidebarOpen = false;
    this.init();
  }

  /**
   * Initialize API docs
   */
  async init() {
    // Wait for i18n to load
    await i18n.init();

    // Setup navigation
    this.setupNavigation();

    // Setup search
    this.setupSearch();

    // Setup mobile sidebar
    this.setupMobileSidebar();

    // Setup language switcher
    this.setupLanguageSwitcher();

    // Setup code examples
    this.setupCodeExamples();

    // Setup scroll spy
    this.setupScrollSpy();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    console.log('✓ ApiDocs initialized');
  }

  /**
   * Setup navigation clicks
   */
  setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();

        // Remove active class from all
        navItems.forEach(nav => nav.classList.remove('active'));

        // Add active to clicked
        item.classList.add('active');

        // Scroll to section
        const targetId = item.getAttribute('href').substring(1);
        const targetSection = document.getElementById(targetId);

        if (targetSection) {
          const offset = 80; // Header height
          const targetPosition = targetSection.offsetTop - offset;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          this.currentSection = targetId;

          // Close mobile sidebar
          if (this.sidebarOpen) {
            this.closeMobileSidebar();
          }
        }
      });
    });
  }

  /**
   * Setup search functionality
   */
  setupSearch() {
    const searchInput = document.getElementById('docs-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();

      if (!query) {
        // Show all sections
        document.querySelectorAll('.doc-section, .doc-section-last').forEach(section => {
          section.style.display = 'block';
        });
        return;
      }

      // Filter sections
      document.querySelectorAll('.doc-section, .doc-section-last').forEach(section => {
        const text = section.textContent.toLowerCase();
        section.style.display = text.includes(query) ? 'block' : 'none';
      });
    });
  }

  /**
   * Setup mobile sidebar toggle
   */
  setupMobileSidebar() {
    const toggleBtn = document.getElementById('mobile-sidebar-toggle');
    const sidebar = document.getElementById('doc-sidebar');

    if (!toggleBtn || !sidebar) return;

    toggleBtn.addEventListener('click', () => {
      this.toggleMobileSidebar();
    });

    // Close on overlay click
    document.addEventListener('click', (e) => {
      if (this.sidebarOpen &&
          !sidebar.contains(e.target) &&
          !toggleBtn.contains(e.target)) {
        this.closeMobileSidebar();
      }
    });
  }

  /**
   * Toggle mobile sidebar
   */
  toggleMobileSidebar() {
    const sidebar = document.getElementById('doc-sidebar');
    if (!sidebar) return;

    this.sidebarOpen = !this.sidebarOpen;

    if (this.sidebarOpen) {
      sidebar.classList.add('open');
    } else {
      sidebar.classList.remove('open');
    }
  }

  /**
   * Close mobile sidebar
   */
  closeMobileSidebar() {
    const sidebar = document.getElementById('doc-sidebar');
    if (!sidebar) return;

    this.sidebarOpen = false;
    sidebar.classList.remove('open');
  }

  /**
   * Setup language switcher
   */
  setupLanguageSwitcher() {
    const langBtn = document.getElementById('lang-switcher-btn');
    if (!langBtn) return;

    langBtn.addEventListener('click', () => {
      const newLocale = i18n.toggleLanguage();
      const langText = document.getElementById('lang-btn-text');

      if (langText) {
        langText.textContent = newLocale === 'zh' ? 'EN' : '中文';
      }

      i18n.translatePage();
      toast.show(i18n.t('api_docs.notifications.lang_switch'), 'success');
    });
  }

  /**
   * Setup code examples in right sidebar
   */
  setupCodeExamples() {
    const codeExamples = [
      {
        section: 'chat-completions',
        title: 'cURL Example',
        language: 'bash',
        code: `curl https://api.nexapi.pro/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk-nex-yourtoken" \\
  -d '{
    "model": "claude-3-5-sonnet",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'`
      },
      {
        section: 'chat-completions',
        title: 'Python Example',
        language: 'python',
        code: `from anthropic import Anthropic

client = Anthropic(
    base_url="https://api.nexapi.pro/v1",
    api_key="sk-nex-yourtoken"
)

response = client.messages.create(
    model="claude-3-5-sonnet",
    messages=[
        {"role": "user", "content": "Hello!"}
    ]
)

print(response.content)`
      },
      {
        section: 'models-endpoint',
        title: 'cURL Example',
        language: 'bash',
        code: `curl https://api.nexapi.pro/v1/models \\
  -H "Authorization: Bearer sk-nex-yourtoken"`
      }
    ];

    // For now, display the first example
    const sidebar = document.getElementById('code-examples-sidebar');
    if (!sidebar) return;

    const firstExample = codeExamples[0];
    sidebar.innerHTML = `
      <div class="sticky top-20">
        <h3 class="text-xs font-bold text-white uppercase tracking-wider font-mono mb-4">Code Example</h3>
        <div id="code-example-container"></div>
      </div>
    `;

    const codeBlock = new CodeBlock({
      code: firstExample.code,
      language: firstExample.language,
      showLineNumbers: false
    });

    const container = document.getElementById('code-example-container');
    if (container) {
      container.appendChild(codeBlock.create());
    }
  }

  /**
   * Setup scroll spy for active section highlighting
   */
  setupScrollSpy() {
    const sections = document.querySelectorAll('[id]');
    const navItems = document.querySelectorAll('.nav-item');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');

          // Update active nav item
          navItems.forEach(item => {
            const href = item.getAttribute('href');
            if (href === `#${id}`) {
              navItems.forEach(nav => nav.classList.remove('active'));
              item.classList.add('active');
            }
          });

          this.currentSection = id;
        }
      });
    }, {
      rootMargin: '-100px 0px -80% 0px'
    });

    sections.forEach(section => {
      observer.observe(section);
    });
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new ApiDocs());
} else {
  new ApiDocs();
}

export default ApiDocs;
