/**
 * SecureAuth Module
 * Authentication page with login/register toggle and plasma background
 */

import i18n from '../../lib/i18n.js';
import toast from '../../lib/toast.js';
import authService from '../../lib/auth.js';
import { createIcons, icons } from 'lucide';

class SecureAuth {
  constructor() {
    this.activeTab = 'login';
    this.isPasswordVisible = false;
    this.init();
  }

  /**
   * Initialize authentication page
   */
  async init() {
    // Wait for i18n to load
    await i18n.init();

    // Translate page to stored locale immediately (like original window.onload)
    i18n.translatePage();
    this.initLanguageButton();

    // Setup plasma background
    this.setupPlasmaBackground();

    // Setup mouse tracking
    this.setupMouseTracking();

    // Setup tab switching
    this.setupTabSwitching();

    // Setup password toggle
    this.setupPasswordToggle();

    // Setup form submission
    this.setupFormSubmission();

    // Setup forgot password
    this.setupForgotPassword();

    // Setup language switcher
    this.setupLanguageSwitcher();

    // Initialize Lucide icons
    if (createIcons && icons) {
      createIcons({ icons });
    }

    console.log('✓ SecureAuth initialized');
  }

  /**
   * Initialize language button text based on current locale
   */
  initLanguageButton() {
    const langText = document.getElementById('lang-btn-text');
    if (langText) {
      const currentLocale = i18n.getLocale();
      langText.textContent = currentLocale === 'zh' ? 'EN' : '中文';
    }
  }

  /**
   * Setup plasma background animation
   */
  setupPlasmaBackground() {
    const canvas = document.getElementById('plasma-flow-bg');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    // Nebula Particle class
    class NebulaParticle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 120 + 60;
        this.vx = (Math.random() - 0.5) * 0.15;
        this.vy = (Math.random() - 0.5) * 0.15;
        this.alpha = Math.random() * 0.15 + 0.05;
        this.color = Math.random() > 0.6 ? '38, 26, 10' : '15, 15, 25';
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < -this.size || this.x > width + this.size ||
            this.y < -this.size || this.y > height + this.size) {
          this.reset();
        }
      }

      draw(ctx) {
        ctx.save();
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        gradient.addColorStop(0, `rgba(${this.color}, ${this.alpha})`);
        gradient.addColorStop(0.5, `rgba(${this.color}, ${this.alpha * 0.4})`);
        gradient.addColorStop(1, 'rgba(5, 5, 7, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Star Seed class (floating cyber cosmic ash)
    class StarSeed {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 1.5 + 0.4;
        this.speed = Math.random() * 0.05 + 0.02;
        this.alpha = Math.random() * 0.8 + 0.2;
      }

      update() {
        this.y -= this.speed;
        if (this.y < -10) {
          this.reset();
          this.y = height + 10;
        }
      }

      draw(ctx) {
        ctx.fillStyle = `rgba(245, 158, 11, ${this.alpha * 0.4})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Create particles
    const activeNebulas = Array.from({ length: 30 }, () => new NebulaParticle());
    const activeStars = Array.from({ length: 60 }, () => new StarSeed());

    // Animation loop
    const renderFlowVideo = () => {
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);

      // Run slow ambient space-cloud simulations
      activeNebulas.forEach(nebula => {
        nebula.update();
        nebula.draw(ctx);
      });

      // Run floating cyber cosmic ash simulations
      activeStars.forEach(star => {
        star.update();
        star.draw(ctx);
      });

      requestAnimationFrame(renderFlowVideo);
    };

    renderFlowVideo();
  }

  /**
   * Setup mouse tracking for glowing beam
   */
  setupMouseTracking() {
    const beam = document.getElementById('glowing-beam');
    if (!beam) return;

    window.addEventListener('mousemove', (e) => {
      const x = e.clientX;
      const y = e.clientY;
      beam.style.left = `${x - 75}px`;
      beam.style.top = `${y - 75}px`;
    });
  }

  /**
   * Setup tab switching (Login/Register)
   */
  setupTabSwitching() {
    const loginBtn = document.getElementById('tab-login-btn');
    const registerBtn = document.getElementById('tab-register-btn');

    if (loginBtn) {
      loginBtn.addEventListener('click', () => this.switchTab('login'));
    }

    if (registerBtn) {
      registerBtn.addEventListener('click', () => this.switchTab('register'));
    }
  }

  /**
   * Switch between login and register tabs
   * @param {string} tabId - 'login' or 'register'
   */
  switchTab(tabId) {
    if (this.activeTab === tabId) return;

    this.activeTab = tabId;

    const slider = document.getElementById('tab-slider');
    const loginBtn = document.getElementById('tab-login-btn');
    const registerBtn = document.getElementById('tab-register-btn');
    const registerFields = document.getElementById('register-fields');
    const submitBtnText = document.getElementById('btn-text-holder');
    const authTitle = document.getElementById('auth-title');
    const authDesc = document.getElementById('auth-desc');

    if (tabId === 'login') {
      // Slide to left
      slider.style.transform = 'translateX(0)';
      loginBtn.className = "relative z-10 py-2.5 text-xs font-bold text-amber-400 transition-colors duration-300 font-mono";
      registerBtn.className = "relative z-10 py-2.5 text-xs font-bold text-neutral-500 hover:text-white transition-colors duration-300 font-mono";

      // Hide register fields
      registerFields.classList.add('opacity-0', 'max-h-0');
      registerFields.classList.remove('opacity-100', 'max-h-96');
      setTimeout(() => registerFields.classList.add('hidden'), 300);

      // Remove required
      document.getElementById('auth-confirm-password').removeAttribute('required');
      document.getElementById('auth-invite').removeAttribute('required');

      // Update text
      submitBtnText.textContent = i18n.t('secure_auth.btn_login');
      authTitle.textContent = i18n.t('secure_auth.title_login');
      authDesc.textContent = i18n.t('secure_auth.desc_login');
    } else {
      // Slide to right
      slider.style.transform = 'translateX(100%)';
      loginBtn.className = "relative z-10 py-2.5 text-xs font-bold text-neutral-500 hover:text-white transition-colors duration-300 font-mono";
      registerBtn.className = "relative z-10 py-2.5 text-xs font-bold text-amber-400 transition-colors duration-300 font-mono";

      // Show register fields
      registerFields.classList.remove('hidden');
      setTimeout(() => {
        registerFields.classList.remove('opacity-0', 'max-h-0');
        registerFields.classList.add('opacity-100', 'max-h-96');
      }, 50);

      // Add required
      document.getElementById('auth-confirm-password').setAttribute('required', 'true');

      // Update text
      submitBtnText.textContent = i18n.t('secure_auth.btn_register');
      authTitle.textContent = i18n.t('secure_auth.title_register');
      authDesc.textContent = i18n.t('secure_auth.desc_register');
    }

    // Re-initialize icons
    if (createIcons && icons) {
      createIcons({ icons });
    }
  }

  /**
   * Setup password visibility toggle
   */
  setupPasswordToggle() {
    const toggleBtn = document.getElementById('toggle-password');
    const pwdInput = document.getElementById('auth-password');
    const eyeIcon = document.getElementById('password-eye');

    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
      this.isPasswordVisible = !this.isPasswordVisible;

      if (this.isPasswordVisible) {
        pwdInput.type = 'text';
        eyeIcon.setAttribute('data-lucide', 'eye-off');
      } else {
        pwdInput.type = 'password';
        eyeIcon.setAttribute('data-lucide', 'eye');
      }

      if (createIcons && icons) {
        createIcons({ icons });
      }
    });
  }

  /**
   * Setup form submission
   */
  setupFormSubmission() {
    const form = document.getElementById('auth-form');
    if (!form) return;

    form.addEventListener('submit', (e) => this.handleSubmit(e));
  }

  /**
   * Handle form submission
   * Calls real auth service for login/register
   * @param {Event} e
   */
  async handleSubmit(e) {
    e.preventDefault();

    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const loader = document.getElementById('btn-loader');

    // Validate register fields
    if (this.activeTab === 'register') {
      const confirmPassword = document.getElementById('auth-confirm-password').value;
      const invite = document.getElementById('auth-invite').value.trim();

      // Check password match
      if (password !== confirmPassword) {
        toast.show(i18n.t('secure_auth.notif_pwd_mismatch'), 'error', 4000);
        return;
      }

      // Validate invite code if provided (only if user supplied one)
      if (invite && invite.length < 5) {
        toast.show(i18n.t('secure_auth.notif_invite_error'), 'error', 4000);
        return;
      }
    }

    // Show loading spinner
    loader.classList.remove('hidden');

    try {
      if (this.activeTab === 'login') {
        await authService.login(email, password);
        toast.show(i18n.t('secure_auth.notif_login_success'), 'success', 4000);
        setTimeout(() => {
          window.location.href = '/pages/user-console/index.html';
        }, 1200);
      } else {
        const confirmPassword = document.getElementById('auth-confirm-password').value;
        const invite = document.getElementById('auth-invite').value.trim();
        await authService.register({
          email,
          password,
          confirmPassword,
          inviteCode: invite,
        });
        toast.show(i18n.t('secure_auth.notif_register_success'), 'success', 4000);
        setTimeout(() => {
          window.location.href = '/pages/user-console/index.html';
        }, 1500);
      }
    } catch (error) {
      // Show backend error message
      const message = error.data?.error || error.data?.message || error.message || 'Authentication failed';
      toast.show(message, 'error', 5000);
    } finally {
      loader.classList.add('hidden');
    }
  }

  /**
   * Setup forgot password handler
   */
  setupForgotPassword() {
    const forgotBtn = document.getElementById('btn-forgot');
    if (!forgotBtn) return;

    forgotBtn.addEventListener('click', () => {
      toast.show(i18n.t('secure_auth.notif_forgot_triggered'), 'success', 4000);
    });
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

      // Update dynamic texts based on active tab state
      const authTitle = document.getElementById('auth-title');
      const authDesc = document.getElementById('auth-desc');
      const submitBtnText = document.getElementById('btn-text-holder');

      if (this.activeTab === 'login') {
        authTitle.textContent = i18n.t('secure_auth.title_login');
        authDesc.textContent = i18n.t('secure_auth.desc_login');
        submitBtnText.textContent = i18n.t('secure_auth.btn_login');
      } else {
        authTitle.textContent = i18n.t('secure_auth.title_register');
        authDesc.textContent = i18n.t('secure_auth.desc_register');
        submitBtnText.textContent = i18n.t('secure_auth.btn_register');
      }

      toast.show(i18n.t('secure_auth.notif_lang_switch'), 'success', 4000);

      // Re-initialize icons
      if (createIcons && icons) {
        createIcons({ icons });
      }
    });
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new SecureAuth());
} else {
  new SecureAuth();
}

export default SecureAuth;
