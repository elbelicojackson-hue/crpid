# NexAPI Pro Frontend

**Modern, modular frontend for the NexAPI sovereign AI gateway platform.**

## 🎯 Project Overview

NexAPI Pro is a transparent AI API gateway platform featuring:
- 250%+ collateral-backed escrow system
- Symmetric raw-cost pricing (2.5% flat fee)
- Multi-channel redundant routing
- Complete bilingual support (English/Chinese)

## 📁 Project Structure

```
nexapi-pro-frontend/
├── src/
│   ├── pages/              # Page-specific modules
│   │   ├── homepage/
│   │   ├── api-docs/
│   │   └── secure-auth/
│   ├── components/         # Reusable UI components
│   │   ├── Header.js
│   │   ├── Footer.js
│   │   ├── CodeBlock.js
│   │   └── Modal.js
│   ├── lib/                # Core utilities
│   │   ├── i18n.js         # Internationalization
│   │   ├── utils.js        # Helper functions
│   │   └── toast.js        # Notifications
│   ├── styles/             # Design system
│   │   ├── tokens.css      # Design tokens
│   │   ├── typography.css  # Typography styles
│   │   ├── components.css  # Component styles
│   │   └── global.css      # Global styles
│   ├── locales/            # Translation files
│   │   ├── en.json
│   │   └── zh.json
│   └── main.js             # Application entry
├── public/                 # Static assets
├── tests/                  # Test suites
├── dist/                   # Production build
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/pnpm/yarn
- Modern browser with ES6+ support

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd nexapi-pro-frontend

# Install dependencies
npm install
# or
pnpm install
```

### Development

```bash
# Start development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm test

# Run E2E tests
npm run test:e2e
```

## 🎨 Design System

### Colors

- **Slate Black**: `#050507` - Primary background
- **Card Obsidian**: `#0a0a0f` - Card backgrounds
- **Gold Accent**: `#f59e0b` - Primary CTAs
- **Emerald Accent**: `#10b981` - Success states
- **Sky Blue**: `#38bdf8` - Info states

### Typography

- **Sans**: Inter (headings, body)
- **Mono**: Fira Code (code, labels)

### Spacing Scale

Based on 4px base unit (space-1 through space-24)

## 🌍 Internationalization

The application supports English and Chinese through a robust i18n system:

```javascript
import i18n from '@lib/i18n.js';

// Get translation
const text = i18n.t('homepage.hero.title');

// With interpolation
const greeting = i18n.t('welcome', { name: 'John' });

// Toggle language
i18n.toggleLanguage();
```

### Translation File Structure

```json
{
  "common": { ... },
  "homepage": { ... },
  "api_docs": { ... },
  "secure_auth": { ... }
}
```

## 🧩 Components

### Header

```javascript
import Header from '@components/Header.js';

const header = new Header();
header.mount('#header-container', {
  showNav: true,
  currentPage: 'homepage'
});
```

### CodeBlock

```javascript
import CodeBlock from '@components/CodeBlock.js';

const codeBlock = new CodeBlock({
  code: 'console.log("Hello World");',
  language: 'javascript',
  showLineNumbers: true
});

document.body.appendChild(codeBlock.create());
```

### Modal

```javascript
import Modal from '@components/Modal.js';

const modal = new Modal({
  title: 'Confirmation',
  content: '<p>Are you sure?</p>',
  onClose: () => console.log('Modal closed')
});

modal.open();
```

### Toast Notifications

```javascript
import toast from '@lib/toast.js';

toast.show('Success message', 'success');
toast.show('Error message', 'error');
toast.show('Info message', 'info');
```

## 🛠️ Utility Functions

```javascript
import { 
  debounce, 
  throttle, 
  copyToClipboard,
  formatCurrency,
  smoothScrollTo 
} from '@lib/utils.js';

// Debounce search input
const handleSearch = debounce((query) => {
  console.log('Searching:', query);
}, 300);

// Format price
const price = formatCurrency(125.50, 'USD', 'en-US');
// "$125.50"

// Copy to clipboard
await copyToClipboard('Text to copy');
```

## 📦 Build Configuration

### Vite

Multi-page application with three entry points:
- `/pages/homepage/index.html`
- `/pages/api-docs/index.html`
- `/pages/secure-auth/index.html`

### Tailwind CSS

Custom configuration extending default theme with:
- Brand colors
- Custom fonts
- Animation utilities

## 🧪 Testing

### Unit Tests

```bash
npm test
```

Tests cover:
- i18n manager
- Utility functions
- Component logic

### E2E Tests

```bash
npm run test:e2e
```

Tests cover:
- Language switching
- Form interactions
- Navigation flows

## 📝 Code Style

- **Indentation**: 2 spaces
- **Quotes**: Single quotes for strings
- **Semicolons**: Required
- **Naming**: camelCase for variables/functions, PascalCase for classes

## 🔐 Security

- No inline scripts (CSP compliant)
- Input sanitization on user-generated content
- XSS protection via HTML escaping
- Secure authentication patterns

## 🚢 Deployment

### Production Build

```bash
npm run build
```

Output in `dist/` directory:
- Minified JS/CSS
- Optimized assets
- Source maps

### Environment Variables

None required for static deployment.

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

- Documentation: [docs.nexapi.pro](https://docs.nexapi.pro)
- Issues: [GitHub Issues](https://github.com/nexapi/frontend/issues)
- Email: support@nexapi.pro

---

**Built with ❤️ by the NexAPI Team**
