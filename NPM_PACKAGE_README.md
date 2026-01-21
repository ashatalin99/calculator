# Converting to NPM Package - Complete Guide

This guide explains how to convert the calculator component into a publishable npm package.

## 📦 Package Structure

```
offer-calculator/
├── src/
│   ├── index.ts                    # Main entry point (exports)
│   ├── lib/
│   │   ├── calculator/             # Core logic
│   │   └── cms/                    # CMS integration
│   └── components/
│       └── calculator/             # React components
├── tests/                          # Test files
├── dist/                           # Built output (gitignored)
├── package.json                    # Package configuration
├── tsconfig.json                   # TypeScript config
├── tsup.config.ts                  # Build config
├── vitest.config.ts                # Test config
├── .npmignore                      # Files to exclude from npm
└── README.md                       # Package documentation
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Build the Package

```bash
npm run build
```

This creates:
- `dist/index.js` - CommonJS bundle
- `dist/index.mjs` - ESM bundle
- `dist/index.d.ts` - TypeScript declarations
- `dist/calculator.css` - Styles

### 3. Test Locally

```bash
# Link package locally
npm link

# In another project
npm link @your-org/offer-calculator
```

### 4. Publish to npm

```bash
# Login to npm
npm login

# Publish (first time)
npm publish --access public

# Publish updates
npm version patch  # 2.0.0 -> 2.0.1
npm publish
```

## 📝 Configuration Files Explained

### `package.json`

Key sections:

```json
{
  "name": "@your-org/offer-calculator",
  "version": "2.0.0",
  "main": "./dist/index.js",        // CJS entry
  "module": "./dist/index.mjs",     // ESM entry
  "types": "./dist/index.d.ts",     // TypeScript types
  "exports": {                      // Modern exports map
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    },
    "./styles": {
      "import": "./dist/calculator.css",
      "require": "./dist/calculator.css"
    },
    "./types": {
      "types": "./dist/types.d.ts",
      "import": "./dist/types.mjs",
      "require": "./dist/types.js"
    }
  },
  "peerDependencies": {             // User must install
    "react": "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0"
  },
  "peerDependenciesMeta": {
    "next": {
      "optional": true              // Next.js features are optional
    }
  }
}
```

### `tsup.config.ts`

Build configuration using tsup (fast bundler):

```typescript
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    types: 'src/lib/calculator/types.ts'  // Separate types entry
  },
  format: ['cjs', 'esm'],           // Both formats
  dts: true,                        // Generate .d.ts files
  external: [
    'react',
    'react-dom',
    'next',
    'next/cache'                    // Next.js is optional
  ],
  clean: true,                      // Clean dist/ before build
  sourcemap: true,                  // Generate source maps
  target: 'es2020',                 // Modern browsers
  onSuccess: 'cp src/components/calculator/calculator.module.css dist/calculator.css'
});
```

**Key points**:
- Bundles both ESM and CJS formats
- CSS is copied separately (not bundled with JS)
- Next.js imports are marked as external (optional dependency)
- Source maps included for debugging

### `src/index.ts`

Main entry point that exports everything:

```typescript
// Components
export { OfferCalculator } from './components/calculator/OfferCalculator';

// Hooks
export { useOfferCalculator } from './lib/calculator/hooks';

// Utils
export { calculateOffer } from './lib/calculator/pricing';

// Types
export type { CalculatorConfig } from './lib/calculator/types';
```

## 📖 Usage After Publishing

### Installation

```bash
npm install @your-org/offer-calculator
```

### Basic Usage

```tsx
import { OfferCalculator } from '@your-org/offer-calculator';
import '@your-org/offer-calculator/styles';

function App() {
  const config = {
    basePrice: 230,
    currency: 'USD',
    // ... rest of config
  };

  return <OfferCalculator config={config} />;
}
```

### Advanced Usage

```tsx
import {
  useOfferCalculator,
  calculateOffer,
  type CalculatorConfig
} from '@your-org/offer-calculator';

// Custom implementation
function CustomCalculator({ config }: { config: CalculatorConfig }) {
  const { calculationResult, toggleDefect } = useOfferCalculator(config);

  return (
    <div>
      <p>Price: ${calculationResult.finalPrice}</p>
      {/* Custom UI */}
    </div>
  );
}
```

## 🔧 Customization Options

### Option 1: Fork and Modify

```bash
git clone https://github.com/your-org/offer-calculator
cd offer-calculator
# Make changes
npm run build
npm publish
```

### Option 2: Extend Components

```tsx
import { OfferCalculator } from '@your-org/offer-calculator';

function CustomCalculator(props) {
  return (
    <div className="my-custom-wrapper">
      <OfferCalculator {...props} />
    </div>
  );
}
```

### Option 3: Use Hooks Only

```tsx
import { useOfferCalculator } from '@your-org/offer-calculator';

// Build completely custom UI using the hook
function MyCalculator({ config }) {
  const {
    calculationResult,
    selectedDefectIds,
    toggleDefect
  } = useOfferCalculator(config);

  return <YourCustomUI />;
}
```

## 📦 Publishing Checklist

Before publishing, ensure:

- [ ] Update version in `package.json`
- [ ] Update `README.md` with examples
- [ ] Run `npm run test` - all tests pass
- [ ] Run `npm run build` - builds successfully
- [ ] Run `npm run typecheck` - no type errors
- [ ] Update `CHANGELOG.md` with changes
- [ ] Tag release in git: `git tag v2.0.0`
- [ ] Push to GitHub: `git push --tags`
- [ ] Publish: `npm publish`

## 🔐 Private npm Registry

If using a private registry:

```bash
# Configure scope
npm config set @your-org:registry https://your-registry.com

# Publish to private registry
npm publish
```

## 📊 Package Size

Current package size:

```
Unpacked Size: ~50kb
Minified: ~20kb
Gzipped: ~7kb
```

Optimize size:

```typescript
// tsup.config.ts
export default defineConfig({
  minify: true,           // Enable minification
  treeshake: true,        // Remove unused code
  splitting: true,        // Code splitting
});
```

## 🌍 CDN Usage (Optional)

After publishing, your package is available on CDN:

```html
<!-- ESM -->
<script type="module">
  import { calculateOffer } from 'https://esm.sh/@your-org/offer-calculator';
</script>

<!-- UMD (if configured) -->
<script src="https://unpkg.com/@your-org/offer-calculator"></script>
```

## 🔄 Versioning Strategy

Follow Semantic Versioning:

- **Patch** (2.0.0 -> 2.0.1): Bug fixes
- **Minor** (2.0.0 -> 2.1.0): New features (backward compatible)
- **Major** (2.0.0 -> 3.0.0): Breaking changes

```bash
npm version patch   # Bug fix
npm version minor   # New feature
npm version major   # Breaking change
npm publish
```

## 📚 Documentation

### Generate API Docs

```bash
# Install TypeDoc
npm install -D typedoc

# Generate docs
npx typedoc src/index.ts
```

### Example Projects

Create an `examples/` directory:

```
examples/
├── nextjs-app/
├── vite-react/
├── cra-app/
└── custom-implementation/
```

## 🧪 Testing the Package

### Run Tests

```bash
# Run all tests (40 tests)
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

**Current test status**: ✅ 40/40 tests passing

### Local Testing

```bash
# Build and pack
npm run build
npm pack

# Install in test project
cd ../test-project
npm install ../offer-calculator/your-org-offer-calculator-2.0.0.tgz
```

### Test Locally with npm link

```bash
# In the package directory
npm link

# In your test project
cd ../test-project
npm link @your-org/offer-calculator

# Use it
import { OfferCalculator } from '@your-org/offer-calculator';
```

### Automated Testing

```yaml
# .github/workflows/test.yml
name: Test Package
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test
      - run: npm run build
```

## 🚢 GitHub Packages (Alternative to npm)

Publish to GitHub Packages:

```bash
# Configure registry
echo "@your-org:registry=https://npm.pkg.github.com" > .npmrc

# Authenticate
npm login --registry=https://npm.pkg.github.com

# Publish
npm publish
```

## 📦 Monorepo Setup (Optional)

If part of a larger project:

```
packages/
├── offer-calculator/      # This package
├── other-component/
└── shared-utils/
```

Use tools like:
- **Turborepo**: Fast monorepo build system
- **Lerna**: Multi-package repository manager
- **pnpm workspaces**: Efficient package manager

## 🔍 Package Quality

Check package quality:

```bash
# Analyze bundle size
npx bundlephobia @your-org/offer-calculator

# Check for vulnerabilities
npm audit

# Lint package.json
npx publint

# Check types
npx attw --pack
```

## 📈 Maintenance

### Regular Updates

```bash
# Update dependencies
npm update

# Check outdated packages
npm outdated

# Update to latest
npx npm-check-updates -u
npm install
```

### Deprecate Old Versions

```bash
# Deprecate a version
npm deprecate @your-org/offer-calculator@1.0.0 "Please upgrade to 2.0.0"

# Unpublish (within 72 hours)
npm unpublish @your-org/offer-calculator@1.0.0
```

## 🎯 Next Steps

1. **Update package name**: Change `@your-org/offer-calculator` to your actual org
2. **Set up CI/CD**: Automate testing and publishing
3. **Create examples**: Build sample projects using the package
4. **Write migration guide**: Help users upgrade from vanilla JS
5. **Add badges**: npm version, downloads, build status
6. **Set up changelog**: Document all changes
7. **Create contributing guide**: Help others contribute

## 📞 Support

For issues with the package:
1. Check documentation
2. Search existing issues
3. Create new issue with reproduction
4. Join community chat/forum

## 🎉 Success Metrics

Track your package:
- npm downloads: https://npm-stat.com
- Bundle size: https://bundlephobia.com
- Type coverage: https://typescript-coverage.org
- Dependencies: https://deps.dev

---

Your package is now ready to be published and shared with the world! 🚀
