/**
 * TypeScript Type Definitions for Offer Calculator
 *
 * This file defines the data contracts between the CMS and the React component.
 * All types are designed to be CMS-agnostic and support runtime validation.
 */

/**
 * Represents a single defect adjustment that can be selected by the user.
 *
 * @example
 * {
 *   id: "check1",
 *   label: "Motherboard issues",
 *   percent: 60,
 *   description: "Select if device has defective MB...",
 *   category: "hardware"
 * }
 */
export interface DefectAdjustment {
  /** Unique identifier for the defect (e.g., "check1", "defect_motherboard") */
  id: string;

  /** Human-readable label displayed in UI (e.g., "Motherboard issues") */
  label: string;

  /** Discount percentage 0-100 (e.g., 60 means 60% discount) */
  percent: number;

  /** Optional tooltip/description text */
  description?: string;

  /** Optional category for grouping in UI (e.g., "hardware", "cosmetic") */
  category?: string;
}

/**
 * Represents a device condition tier (e.g., Flawless, Good, Fair, Poor).
 *
 * IMPORTANT: CMS stores "percent" as whole numbers (75, 85, 100, 120).
 * Component computes "multiplier" for calculations: multiplier = percent / 100
 *
 * @example
 * {
 *   id: "fair",
 *   label: "Fair",
 *   percent: 85,
 *   multiplier: 0.85,
 *   description: "Device shows normal signs of wear...",
 *   isDefault: false
 * }
 */
export interface ConditionTier {
  /** Unique identifier for the condition tier (e.g., "flawless", "fair") */
  id: string;

  /** Display name for the tier (e.g., "Flawless", "Good") */
  label: string;

  /** CMS value: whole number (e.g., 75, 85, 100, 120) */
  percent: number;

  /** Computed multiplier for calculations (percent / 100) */
  multiplier: number;

  /** Description of the condition */
  description: string;

  /** Mark this tier as the default selected option */
  isDefault?: boolean;
}

/**
 * Device metadata from CMS
 */
export interface DeviceInfo {
  /** Device database ID */
  id: string | number;

  /** Device model name (e.g., "Dell G15 5510 Intel Core i5 10th Gen") */
  model: string;

  /** Device type (e.g., "laptop", "phone", "tablet") */
  type: string;
}

/**
 * Complete calculator configuration from CMS.
 * This is the root data structure passed to the calculator component.
 *
 * @example
 * {
 *   basePrice: 230.00,
 *   currency: "USD",
 *   defects: [...],
 *   conditions: [...],
 *   device: {...},
 *   minimumOffer: 1.00
 * }
 */
export interface CalculatorConfig {
  /** Base price for "perfect" condition (before any adjustments) */
  basePrice: number;

  /** ISO 4217 currency code (e.g., "USD", "EUR", "GBP") */
  currency: string;

  /** Available defects that can be selected */
  defects: DefectAdjustment[];

  /** Available condition tiers */
  conditions: ConditionTier[];

  /** Device metadata */
  device: DeviceInfo;

  /** Minimum offer floor (default: 1.00) */
  minimumOffer: number;
}

/**
 * Detailed breakdown of the price calculation.
 * Returned by calculateOffer() for transparency and debugging.
 */
export interface CalculationBreakdown {
  /** Original base price from CMS */
  basePrice: number;

  /** Condition multiplier applied (e.g., 0.85 for "Fair") */
  conditionMultiplier: number;

  /** Price after applying condition multiplier (before defects) */
  priceAfterCondition: number;

  /** List of defects that were applied (sorted by severity DESC) */
  appliedDefects: DefectAdjustment[];

  /** Total discount percentage (sum of all defects, for display only) */
  totalDiscountPercent: number;

  /** Calculated price before minimum clamp */
  priceBeforeClamp: number;

  /** Whether minimum price was enforced */
  minimumEnforced: boolean;
}

/**
 * Result of the price calculation with full breakdown.
 * This is the primary return type from calculateOffer().
 */
export interface CalculationResult {
  /** Final offer price (always >= minimumOffer) */
  finalPrice: number;

  /** Detailed breakdown for transparency */
  breakdown: CalculationBreakdown;
}

/**
 * Validation error returned by validateConfig()
 */
export interface ValidationError {
  /** Field that failed validation */
  field: string;

  /** Human-readable error message */
  message: string;

  /** Severity level */
  severity: 'error' | 'warning';
}

/**
 * State managed by the useOfferCalculator hook
 */
export interface CalculatorState {
  /** Set of selected defect IDs */
  selectedDefectIds: Set<string>;

  /** Currently selected condition tier ID */
  selectedConditionId: string;

  /** Whether defects section is visible/enabled */
  hasDefects: boolean;
}

/**
 * Handlers returned by the useOfferCalculator hook
 */
export interface CalculatorHandlers {
  /** Toggle a defect selection on/off */
  toggleDefect: (defectId: string) => void;

  /** Select a condition tier */
  selectCondition: (conditionId: string) => void;

  /** Toggle defects section visibility */
  toggleHasDefects: () => void;

  /** Clear all selected defects */
  clearDefects: () => void;
}

/**
 * Complete return type from useOfferCalculator hook
 */
export interface UseOfferCalculatorResult extends CalculatorState, CalculatorHandlers {
  /** Current calculation result */
  calculationResult: CalculationResult;

  /** List of currently selected defects (derived) */
  selectedDefects: DefectAdjustment[];

  /** Current condition tier (derived) */
  currentCondition: ConditionTier;
}
