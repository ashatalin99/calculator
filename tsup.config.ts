/**
 * tsup configuration for bundling the package
 * Builds ESM, CJS, and TypeScript declarations
 */

import { defineConfig } from 'tsup';

export default defineConfig({
  // Entry points
  entry: {
    index: 'src/index.ts',
    types: 'src/lib/calculator/types.ts',
  },

  // Output formats
  format: ['cjs', 'esm'],

  // Generate TypeScript declarations
  dts: true,

  // Sourcemaps for debugging
  sourcemap: true,

  // Clean dist before build
  clean: true,

  // Minify output
  minify: false, // Set to true for production

  // Bundle dependencies or mark as external
  external: [
    'react',
    'react-dom',
    'next',
    'next/cache',
  ],

  // Split code by entry point
  splitting: false,

  // Target ES2020 for modern browsers
  target: 'es2020',

  // Bundle CSS
  injectStyle: false,

  // Copy CSS file separately
  onSuccess: 'cp src/components/calculator/calculator.module.css dist/calculator.css',

  // Tree shaking
  treeshake: true,

  // Output directory
  outDir: 'dist',

  // Preserve dynamic imports
  shims: true,
});
