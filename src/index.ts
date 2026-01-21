/**
 * Main entry point for @your-org/offer-calculator
 *
 * This package exports React components, hooks, and utilities for building
 * CMS-driven device offer calculators with multiplicative cascading discounts.
 *
 * @packageDocumentation
 */

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export { OfferCalculator, CalculatorErrorBoundary } from './components/calculator/OfferCalculator';

// ============================================================================
// SUB-COMPONENTS (for custom implementations)
// ============================================================================

export { ConditionTabs, CompactConditionSelector } from './components/calculator/ConditionTabs';
export { DefectCheckbox, DefectCheckboxList } from './components/calculator/DefectCheckbox';
export { PriceDisplay, CompactPriceDisplay } from './components/calculator/PriceDisplay';

// ============================================================================
// HOOKS
// ============================================================================

export { useOfferCalculator, useDefectCheckbox } from './lib/calculator/hooks';

// ============================================================================
// CORE CALCULATION LOGIC (for server-side or custom use)
// ============================================================================

export {
  calculateOffer,
  formatCurrency,
  calculateEffectiveDiscount,
} from './lib/calculator/pricing';

// ============================================================================
// VALIDATION & NORMALIZATION
// ============================================================================

export {
  normalizeConfig,
  validateConfig,
  hasErrors,
  formatValidationErrors,
} from './lib/calculator/validation';

// ============================================================================
// CMS INTEGRATION (optional - can be replaced)
// ============================================================================

export {
  fetchCalculatorConfig,
  getMockCalculatorConfig,
  revalidateCalculatorConfig,
} from './lib/cms/fetchCalculatorConfig';

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type {
  // Main types
  CalculatorConfig,
  DefectAdjustment,
  ConditionTier,
  DeviceInfo,

  // Calculation types
  CalculationResult,
  CalculationBreakdown,

  // State types
  CalculatorState,
  CalculatorHandlers,
  UseOfferCalculatorResult,

  // Validation types
  ValidationError,
} from './lib/calculator/types';

// ============================================================================
// VERSION
// ============================================================================

export const VERSION = '2.0.0';
