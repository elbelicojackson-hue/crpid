# 🚀 快速启动指南

## 项目已创建文件清单

```
nexapi-pro-frontend/                    (共 24 个文件)
├── 📄 配置文件 (8)
│   ├── package.json                    # 项目依赖和脚本
│   ├── vite.config.js                  # Vite 构建配置
│   ├── tailwind.config.js              # Tailwind CSS 配置
│   ├── postcss.config.js               # PostCSS 配置
│   ├── .gitignore                      # Git 忽略规则
│   ├── README.md                       # 项目文档
│   ├── MIGRATION.md                    # 迁移检查清单
│   └── SUMMARY.md                      # 工程化总结
│
├── 📁 src/
│   ├── main.js                         # 应用入口点
│   │
│   ├── 📁 components/ (4 个组件)
│   │   ├── Header.js                   # 导航栏组件
│   │   ├── Footer.js                   # 页脚组件
│   │   ├── CodeBlock.js                # 代码块组件
│   │   └── Modal.js                    # 模态框组件
│   │
│   ├── 📁 lib/ (3 个核心库)
│   │   ├── i18n.js                     # 国际化管理器
│   │   ├── toast.js                    # 通知系统
│   │   └── utils.js                    # 工具函数库
│   │
│   ├── 📁 locales/ (2 个翻译文件)
│   │   ├── en.json                     # 英文翻译
│   │   └── zh.json                     # 中文翻译
│   │
│   ├── 📁 styles/ (4 个样式文件)
│   │   ├── tokens.css                  # 设计令牌
│   │   ├── typography.css              # 排版系统
│   │   ├── components.css              # 组件样式
│   │   └── global.css                  # 全局样式
│   │
│   └── 📁 pages/
│       └── 📁 homepage/
│           ├── index.html              # 主页 HTML
│           └── HomePage.js             # 主页交互逻辑
```

## 第一步：安装依赖

```bash
cd E:\cpierd\nexapi-pro-frontend
npm install
```

**预计安装时间**: 2-5 分钟  
**包大小**: ~150MB

### 主要依赖
- `vite` - 开发服务器和构建工具
- `tailwindcss` - CSS 框架
- `postcss` - CSS 处理器
- `autoprefixer` - 浏览器前缀
- `lucide` - 图标库

### 开发依赖
- `vitest` - 单元测试
- `@playwright/test` - E2E 测试
- `eslint` - 代码检查
- `prettier` - 代码格式化

## 第二步：启动开发服务器

```bash
npm run dev
```

**访问地址**: http://localhost:3000/pages/homepage/index.html

### 开发模式特性
✅ 热模块替换 (HMR) - 代码修改即时生效  
✅ 快速启动 - Vite 预打包  
✅ 源码映射 - 便于调试  
✅ 错误提示 - 友好的错误界面

## 第三步：开发指南

### 修改页面内容

1. **编辑 HTML 结构**
   ```bash
   # 打开主页 HTML
   code src/pages/homepage/index.html
   ```

2. **修改交互逻辑**
   ```bash
   # 编辑主页 JavaScript
   code src/pages/homepage/HomePage.js
   ```

3. **调整样式**
   ```bash
   # 修改全局样式
   code src/styles/global.css
   ```

4. **更新翻译**
   ```bash
   # 编辑中文翻译
   code src/locales/zh.json
   ```

### 添加新页面

1. 创建页面目录
   ```bash
   mkdir -p src/pages/new-page
   ```

2. 创建 HTML 文件
   ```bash
   touch src/pages/new-page/index.html
   ```

3. 创建 JavaScript 模块
   ```bash
   touch src/pages/new-page/NewPage.js
   ```

4. 更新 Vite 配置
   ```javascript
   // vite.config.js
   input: {
     homepage: resolve(__dirname, 'src/pages/homepage/index.html'),
     'new-page': resolve(__dirname, 'src/pages/new-page/index.html'),
   }
   ```

### 使用组件

```javascript
// 导入组件
import Header from '@components/Header.js';
import toast from '@lib/toast.js';
import i18n from '@lib/i18n.js';

// 使用 Header
const header = new Header();
header.mount('#header-container');

// 显示通知
toast.show('操作成功', 'success');

// 获取翻译
const title = i18n.t('homepage.hero.title');
```

## 第四步：生产构建

```bash
npm run build
```

**输出目录**: `dist/`  
**构建内容**:
- 压缩的 HTML/CSS/JS
- 优化的资源文件
- Source maps (可选)

### 构建优化
- ✅ Tree-shaking - 移除未使用代码
- ✅ 代码分割 - 按需加载
- ✅ 资源压缩 - Gzip/Brotli
- ✅ 缓存优化 - 内容哈希

### 预览构建结果

```bash
npm run preview
```

访问: http://localhost:4173

## 常用命令

```bash
# 开发模式
npm run dev

# 生产构建
npm run build

# 预览构建
npm run preview

# 运行测试
npm test

# 代码检查
npm run lint

# 代码格式化
npm run format
```

## 📚 学习资源

### 内部文档
- `README.md` - 完整项目文档
- `SUMMARY.md` - 工程化总结
- `MIGRATION.md` - 迁移进度

### 代码示例
- `src/components/` - 组件实现参考
- `src/lib/` - 工具库使用方法
- `src/pages/homepage/` - 页面开发示例

### 关键文件说明

**i18n.js** - 国际化
```javascript
// 初始化
await i18n.init();

// 获取翻译
i18n.t('homepage.hero.title');

// 切换语言
i18n.toggleLanguage();
```

**toast.js** - 通知
```javascript
toast.show('成功', 'success');
toast.show('错误', 'error');
toast.show('信息', 'info');
```

**utils.js** - 工具函数
```javascript
import { debounce, formatCurrency, copyToClipboard } from '@lib/utils.js';

const search = debounce((q) => console.log(q), 300);
const price = formatCurrency(125.50, 'USD');
await copyToClipboard('复制内容');
```

## 🔧 故障排除

### 端口被占用
```bash
# 修改端口
npm run dev -- --port 3001
```

### 依赖安装失败
```bash
# 清除缓存重新安装
rm -rf node_modules package-lock.json
npm install
```

### 热更新不生效
```bash
# 重启开发服务器
Ctrl+C
npm run dev
```

### 构建错误
```bash
# 检查语法错误
npm run lint

# 清除缓存重新构建
rm -rf dist .vite
npm run build
```

## 📞 获取帮助

- **查看日志**: 开发服务器终端输出
- **浏览器控制台**: F12 查看错误信息
- **文档**: 查阅 README.md 和 SUMMARY.md
- **代码注释**: 所有模块都有详细的 JSDoc 注释

## ✅ 验证安装

运行以下命令验证环境：

```bash
# 检查 Node.js 版本 (需要 18+)
node --version

# 检查 npm 版本
npm --version

# 验证项目结构
ls -la src/

# 测试开发服务器
npm run dev
```

## 🎯 下一步

1. ✅ 熟悉项目结构
2. ✅ 阅读 README.md
3. ✅ 运行开发服务器
4. ✅ 修改示例页面
5. ✅ 创建新组件
6. ✅ 添加新页面
7. ✅ 编写测试

---

**准备开始开发？** 运行 `npm run dev` 启动项目！ 🚀
