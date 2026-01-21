# Troubleshooting Guide

Common issues and solutions when building/using the package.

## Build Issues

### ❌ "Object is possibly 'undefined'" TypeScript errors

**Issue**: Strict TypeScript checking with `exactOptionalPropertyTypes: true`

**Solution**: Already fixed! The package uses proper optional property handling:

```typescript
// ❌ Wrong
const defect = {
  id: 'test',
  label: 'Test',
  description: item.description ? String(item.description) : undefined  // Error!
};

// ✅ Correct
const defect: DefectAdjustment = {
  id: 'test',
  label: 'Test'
};
if (item.description) {
  defect.description = String(item.description);
}
```

### ❌ "Cannot find module '*.module.css'"

**Issue**: TypeScript doesn't recognize CSS module imports

**Solution**: Already fixed with `src/types/css.d.ts`:

```typescript
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
```

### ❌ "Cannot find module 'next/cache'"

**Issue**: Next.js is an optional peer dependency

**Solution**: Already fixed with type declarations and `@ts-expect-error`:

```typescript
// src/types/next.d.ts
declare module 'next/cache' {
  export function revalidateTag(tag: string): void;
}

// In code
// @ts-expect-error - next/cache is an optional peer dependency
const { revalidateTag } = await import('next/cache');
```

### ❌ Build succeeds but warns "Generated an empty chunk: types"

**Issue**: `types` entry point exports only TypeScript types (no runtime code)

**Solution**: This is expected behavior. The warning is harmless. tsup generates:
- `dist/types.js` (82 bytes - empty)
- `dist/types.d.ts` (1.7KB - actual types)

Users import types like: `import type { CalculatorConfig } from '@your-org/offer-calculator/types'`

## Test Issues

### ❌ "Cannot find module '@vitejs/plugin-react'"

**Issue**: React plugin not needed for unit tests

**Solution**: Already fixed - removed React plugin from `vitest.config.ts`:

```typescript
// Before
import react from '@vitejs/plugin-react';
plugins: [react()]

// After
plugins: []
```

The calculator tests don't render React components, only test pure functions.

### ❌ Tests fail with "Module not found: @/"

**Issue**: Path alias not configured in Vitest

**Solution**: Already configured in `vitest.config.ts`:

```typescript
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src')
  }
}
```

## Usage Issues

### ❌ "Hooks can only be called inside the body of a function component"

**Issue**: Using the package in a non-React environment

**Solution**: Only use React components/hooks in React apps:

```typescript
// ❌ Don't do this in Node.js
const result = useOfferCalculator(config);

// ✅ Use pure functions instead
import { calculateOffer } from '@your-org/offer-calculator';
const result = calculateOffer(basePrice, multiplier, defects, minimum);
```

### ❌ Styles not loading

**Issue**: CSS not imported

**Solution**: Import styles in your app:

```typescript
import '@your-org/offer-calculator/styles';
// or
import '@your-org/offer-calculator/dist/calculator.css';
```

### ❌ "Module parse failed: Unexpected token" with CSS

**Issue**: Your bundler doesn't handle CSS imports

**Solution**: Configure your bundler to handle CSS:

```javascript
// webpack.config.js
module: {
  rules: [
    {
      test: /\.css$/,
      use: ['style-loader', 'css-loader']
    }
  ]
}

// vite.config.ts
// CSS is handled automatically

// Next.js
// Import in _app.tsx or layout.tsx
```

### ❌ Calculator shows $1.00 for everything

**Issue**: Invalid config - `basePrice` is missing or 0

**Solution**: Check your config:

```typescript
console.log('Config:', config);
// Ensure: config.basePrice > 0

// Valid config
const config = {
  basePrice: 230.00,  // Must be > 0
  currency: 'USD',
  defects: [...],     // Must have at least 1 defect
  conditions: [...],  // Must have at least 1 condition
  device: { id: '123', model: 'Test', type: 'laptop' },
  minimumOffer: 1.00
};
```

## TypeScript Issues

### ❌ "Property 'description' is incompatible"

**Issue**: Using wrong type structure

**Solution**: Use the exported types:

```typescript
import type { DefectAdjustment } from '@your-org/offer-calculator';

// ✅ Correct - optional properties are truly optional
const defect: DefectAdjustment = {
  id: 'test',
  label: 'Test Defect',
  percent: 50
  // description and category are optional
};

// ✅ Can add them conditionally
if (hasDescription) {
  defect.description = 'Some description';
}
```

### ❌ "Type 'undefined' is not assignable to type 'ConditionTier'"

**Issue**: Not handling potential undefined in array access

**Solution**: Already fixed in the package, but if extending:

```typescript
// ❌ Wrong
const condition = conditions[0];  // Could be undefined

// ✅ Correct
const condition = conditions[0];
if (!condition) {
  throw new Error('No conditions available');
}
// Or use optional chaining
const conditionId = conditions[0]?.id;
```

## Next.js Issues

### ❌ "window is not defined" in Next.js

**Issue**: Client components used in server context

**Solution**: Mark components with 'use client':

```typescript
'use client';  // Add this at the top

import { OfferCalculator } from '@your-org/offer-calculator';
```

### ❌ "fetch.next is not a function" outside Next.js

**Issue**: Using Next.js-specific fetch in regular React app

**Solution**: The package handles this automatically. The `next.revalidate` option is ignored in non-Next.js environments.

If you're implementing your own fetcher:

```typescript
// Works in both Next.js and regular React
const response = await fetch(url, {
  ...(typeof window === 'undefined' && {
    next: { revalidate: 3600 }
  })
});
```

## Publishing Issues

### ❌ "npm ERR! 403 Forbidden"

**Issue**: Package name already taken or no permission

**Solution**:
1. Use a scoped package: `@your-company/offer-calculator`
2. Login to npm: `npm login`
3. Publish with access flag: `npm publish --access public`

### ❌ "npm ERR! You must be logged in to publish packages"

**Solution**:
```bash
npm login
# Enter your npm credentials
npm publish --access public
```

### ❌ Package published but imports fail

**Issue**: Missing files in npm package

**Solution**: Check `.npmignore` and `package.json` `files` field:

```json
// package.json
{
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ]
}
```

Verify with:
```bash
npm pack --dry-run
```

## Performance Issues

### ❌ Calculator is slow with many defects

**Issue**: Not likely - calculations are <5ms even with 50 defects

**Solution**: If you're experiencing slowness:

```typescript
// Memoize the config
const config = useMemo(() => ({
  basePrice: 230,
  // ... rest of config
}), [dependencies]);

// Use the hook
const result = useOfferCalculator(config);
```

### ❌ Too many re-renders

**Issue**: Creating new objects in render

**Solution**:

```typescript
// ❌ Don't create new objects in render
<OfferCalculator config={{ basePrice: 230, ... }} />

// ✅ Memoize or define outside
const config = {
  basePrice: 230,
  // ...
};
<OfferCalculator config={config} />
```

## Getting Help

If you encounter issues not listed here:

1. **Check the build**: `npm run build`
2. **Run tests**: `npm test`
3. **Check examples**: See `CALCULATOR_README.md`
4. **Debug TypeScript**: `npm run typecheck`
5. **Create an issue**: Include error message, Node version, and minimal reproduction

## Common Commands

```bash
# Clean rebuild
rm -rf dist node_modules
npm install
npm run build
npm test

# Check package contents
npm pack --dry-run

# Test locally
npm link

# Verify types
npm run typecheck

# Check bundle size
npx bundlephobia ./dist/index.mjs
```

## Success Checklist

Before publishing, verify:

- [ ] `npm run build` succeeds
- [ ] `npm test` passes (40/40 tests)
- [ ] `npm run typecheck` shows no errors
- [ ] Package name is unique on npm
- [ ] README.md is updated
- [ ] Version number is correct
- [ ] Repository URL is set
- [ ] License is appropriate

If all checks pass, you're ready to publish! 🚀
