/**
 * CinematicBackground Component
 * Professional animated background with particles, data streams, and mouse interaction
 */

export default class CinematicBackground {
  constructor(options = {}) {
    this.options = {
      containerId: 'cinematic-canvas-bg',
      showVignette: true,
      particleCount: null, // Auto-calculate based on screen size
      streamCount: null, // Auto-calculate
      mouseRadius: 250,
      colors: [
        'rgba(245, 158, 11, ', // Amber
        'rgba(16, 185, 129, ', // Emerald
        'rgba(56, 189, 248, '  // Sky Blue
      ],
      ...options
    };

    this.canvas = null;
    this.ctx = null;
    this.width = 0;
    this.height = 0;
    this.particles = [];
    this.dataStreams = [];
    this.mouse = { x: null, y: null, radius: this.options.mouseRadius };
    this.frame = 0;
    this.animationId = null;
  }

  /**
   * Initialize and mount background
   */
  init() {
    this.createCanvas();
    this.setupEventListeners();
    this.resize();
    this.animate();
  }

  /**
   * Create canvas element
   */
  createCanvas() {
    // Create canvas
    this.canvas = document.createElement('canvas');
    this.canvas.id = this.options.containerId;
    this.canvas.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 0;
      pointer-events: auto;
    `;

    // Insert at beginning of body
    document.body.insertBefore(this.canvas, document.body.firstChild);

    // Get context with performance optimization
    this.ctx = this.canvas.getContext('2d', { alpha: false });

    // Create vignette overlay if enabled
    if (this.options.showVignette) {
      const vignette = document.createElement('div');
      vignette.className = 'overlay-vignette';
      vignette.style.cssText = `
        position: fixed;
        inset: 0;
        background: radial-gradient(circle at center, transparent 0%, #050507 100%);
        z-index: 1;
        pointer-events: none;
      `;
      document.body.insertBefore(vignette, this.canvas.nextSibling);
    }
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    window.addEventListener('mouseout', () => this.handleMouseOut());
  }

  /**
   * Handle mouse move
   */
  handleMouseMove(e) {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
  }

  /**
   * Handle mouse out
   */
  handleMouseOut() {
    this.mouse.x = null;
    this.mouse.y = null;
  }

  /**
   * Resize canvas
   */
  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
    this.initParticles();
  }

  /**
   * Initialize particles and data streams
   */
  initParticles() {
    this.particles = [];
    this.dataStreams = [];

    // Calculate particle count based on screen size
    let particleCount = this.options.particleCount ||
      Math.min(200, (this.width * this.height) / 12000);

    for (let i = 0; i < particleCount; i++) {
      this.particles.push(new Particle(this.width, this.height, this.options.colors));
    }

    // Calculate stream count
    let streamCount = this.options.streamCount || Math.floor(this.width / 60);

    for (let i = 0; i < streamCount; i++) {
      this.dataStreams.push(new DataStream(this.width, this.height));
    }
  }

  /**
   * Connect nearby particles with lines
   */
  connectParticles() {
    const maxDistance = 120;

    for (let a = 0; a < this.particles.length; a++) {
      for (let b = a + 1; b < this.particles.length; b++) {
        const dx = this.particles[a].x - this.particles[b].x;
        const dy = this.particles[a].y - this.particles[b].y;
        const distance = Math.hypot(dx, dy);

        if (distance < maxDistance) {
          const opacity = (1 - distance / maxDistance) * 0.2;
          this.ctx.strokeStyle = `rgba(245, 158, 11, ${opacity})`;
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[a].x, this.particles[a].y);
          this.ctx.lineTo(this.particles[b].x, this.particles[b].y);
          this.ctx.stroke();
        }
      }
    }
  }

  /**
   * Animation loop
   */
  animate() {
    // Motion blur effect
    this.ctx.fillStyle = 'rgba(5, 5, 7, 0.15)';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Draw data streams (background layer)
    for (const stream of this.dataStreams) {
      stream.update();
      stream.draw(this.ctx);
    }

    // Update and draw particles
    for (const particle of this.particles) {
      particle.update(this.mouse, this.width, this.height);
      particle.draw(this.ctx);
    }

    // Connect particles
    this.connectParticles();

    this.frame++;
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  /**
   * Destroy background
   */
  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }

    const vignette = document.querySelector('.overlay-vignette');
    if (vignette && vignette.parentNode) {
      vignette.parentNode.removeChild(vignette);
    }

    window.removeEventListener('resize', () => this.resize());
    window.removeEventListener('mousemove', (e) => this.handleMouseMove(e));
    window.removeEventListener('mouseout', () => this.handleMouseOut());
  }
}

/**
 * Particle Class
 */
class Particle {
  constructor(width, height, colors) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = (Math.random() - 0.5) * 0.8;
    this.vy = (Math.random() - 0.5) * 0.8;
    this.baseRadius = Math.random() * 2 + 0.5;
    this.radius = this.baseRadius;
    this.colorStr = colors[Math.floor(Math.random() * colors.length)];
    this.depth = Math.random(); // Parallax depth (0-1)
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

    // Fade based on depth
    const alpha = (1 - this.depth) * 0.8 + 0.1;
    ctx.fillStyle = this.colorStr + alpha + ')';

    // Glow effect for larger particles
    if (this.baseRadius > 1.5) {
      ctx.shadowBlur = 15;
      ctx.shadowColor = this.colorStr + '1)';
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fill();
    ctx.shadowBlur = 0;
  }

  update(mouse, width, height) {
    // Parallax movement
    this.x += this.vx * (1 - this.depth);
    this.y += this.vy * (1 - this.depth);

    // Bounce off walls
    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;

    // Mouse interaction (quantum repulsion field)
    if (mouse.x != null && mouse.y != null) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distance = Math.hypot(dx, dy);

      if (distance < mouse.radius) {
        const forceDirectionX = dx / distance;
        const forceDirectionY = dy / distance;
        const force = (mouse.radius - distance) / mouse.radius;

        // Push away
        this.x -= forceDirectionX * force * 3;
        this.y -= forceDirectionY * force * 3;

        // Enlarge on hover
        this.radius = this.baseRadius + force * 3;
      } else {
        // Smooth return to base size
        this.radius = Math.max(this.baseRadius, this.radius - 0.1);
      }
    } else {
      this.radius = Math.max(this.baseRadius, this.radius - 0.1);
    }
  }
}

/**
 * DataStream Class (Code Rain)
 */
class DataStream {
  constructor(width, height) {
    this.x = Math.random() * width;
    this.y = Math.random() * height * -1;
    this.speed = Math.random() * 2 + 1;
    this.chars = "01HEXAPINEXUSPROXY".split('');
    this.text = "";

    // Generate random length string
    for (let i = 0; i < Math.floor(Math.random() * 8 + 3); i++) {
      this.text += this.chars[Math.floor(Math.random() * this.chars.length)] + "\n";
    }

    this.fontSize = Math.random() * 10 + 8;
    this.alpha = Math.random() * 0.15 + 0.05;
  }

  draw(ctx) {
    ctx.font = `bold ${this.fontSize}px 'Fira Code', monospace`;
    ctx.fillStyle = `rgba(16, 185, 129, ${this.alpha})`;
    ctx.textAlign = 'center';

    const lines = this.text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], this.x, this.y + (i * this.fontSize));
    }
  }

  update() {
    this.y += this.speed;

    // Reset at bottom
    if (this.y > window.innerHeight) {
      this.y = -200;
      this.x = Math.random() * window.innerWidth;
    }
  }
}
