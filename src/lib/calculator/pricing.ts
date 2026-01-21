/**
 * Pure Pricing Calculation Functions
 *
 * This module contains the core business logic for calculating device offers.
 * Uses multiplicative cascading for defect discounts (order-independent).
 *
 * ALGORITHM:
 * 1. Apply condition multiplier to base price
 * 2. Sort defects by severity (highest percent first)
 * 3. Apply each defect multiplicatively: price *= (1 - percent/100)
 * 4. Round to 2 decimal places
 * 5. Enforce minimum offer floor: max(minimumOffer, price)
 *
 * @module pricing
 */

import type {
  DefectAdjustment,
  CalculationResult,
  CalculationBreakdown,
} from './types';

/**
 * Calculate final offer using multiplicative cascading discounts.
 *
 * This is a pure function with no side effects - all calculations are deterministic
 * and order-independent (defects are sorted internally by severity).
 *
 * @param basePrice - Base price from CMS (before any adjustments)
 * @param conditionMultiplier - Condition tier multiplier (e.g., 0.85 for "Fair", 1.0 for "Flawless")
 * @param selectedDefects - Array of selected defects
 * @param minimumOffer - Minimum offer floor (default: 1.00)
 * @returns Calculation result with final price and detailed breakdown
 *
 * @example
 * // Base: $230, Condition: Flawless (1.0), Defects: 60%, 45%
 * const result = calculateOffer(230, 1.0, [
 *   { id: 'check1', label: 'Motherboard', percent: 60 },
 *   { id: 'check2', label: 'Screen', percent: 45 }
 * ], 1.00);
 * // result.finalPrice = 50.60
 * // Calculation: 230 * 1.0 * 0.4 * 0.55 = 50.60
 */
export function calculateOffer(
  basePrice: number,
  conditionMultiplier: number,
  selectedDefects: DefectAdjustment[],
  minimumOffer: number = 1.00
): CalculationResult {
  // STEP 1: Validate inputs
  const parsedBasePrice = parseFloat(String(basePrice));
  const parsedConditionMultiplier = parseFloat(String(conditionMultiplier));
  const parsedMinimumOffer = parseFloat(String(minimumOffer));

  // Handle invalid base price
  if (
    isNaN(parsedBasePrice) ||
    parsedBasePrice <= 0 ||
    !isFinite(parsedBasePrice)
  ) {
    console.error(
      '[calculateOffer] Invalid base price:',
      basePrice,
      '| Returning minimum offer'
    );
    return createMinimumOfferResult(
      basePrice,
      parsedConditionMultiplier || 1.0,
      selectedDefects,
      parsedMinimumOffer
    );
  }

  // Handle invalid condition multiplier (fallback to 1.0)
  const validConditionMultiplier =
    isNaN(parsedConditionMultiplier) ||
    !isFinite(parsedConditionMultiplier) ||
    parsedConditionMultiplier <= 0
      ? 1.0
      : parsedConditionMultiplier;

  // Handle invalid minimum offer (fallback to 1.00)
  const validMinimumOffer =
    isNaN(parsedMinimumOffer) ||
    !isFinite(parsedMinimumOffer) ||
    parsedMinimumOffer <= 0
      ? 1.0
      : parsedMinimumOffer;

  // STEP 2: Apply condition multiplier
  let price = parsedBasePrice * validConditionMultiplier;
  const priceAfterCondition = price;

  // STEP 3: Sort defects by severity (DESC)
  // Filter out invalid defects
  const validDefects = selectedDefects.filter((d) => {
    const percent = parseFloat(String(d.percent));
    if (isNaN(percent) || !isFinite(percent) || percent < 0 || percent > 100) {
      console.warn('[calculateOffer] Invalid defect percent:', d);
      return false;
    }
    return true;
  });

  const sortedDefects = [...validDefects].sort(
    (a, b) => b.percent - a.percent
  );

  // STEP 4: Apply each defect multiplicatively
  for (const defect of sortedDefects) {
    const discountMultiplier = 1 - defect.percent / 100;
    price = price * discountMultiplier;
  }

  // STEP 5: Round to 2 decimal places
  const priceBeforeClamp = Math.round(price * 100) / 100;

  // STEP 6: Enforce minimum offer
  const finalPrice = Math.max(validMinimumOffer, priceBeforeClamp);
  const minimumEnforced = finalPrice === validMinimumOffer && priceBeforeClamp < validMinimumOffer;

  // Log warning if minimum was enforced
  if (minimumEnforced) {
    console.warn(
      `[calculateOffer] Minimum price enforced: $${priceBeforeClamp.toFixed(2)} → $${finalPrice.toFixed(2)}`
    );
  }

  // STEP 7: Calculate total discount percent (for display only)
  const totalDiscountPercent = sortedDefects.reduce(
    (sum, defect) => sum + defect.percent,
    0
  );

  // STEP 8: Build breakdown
  const breakdown: CalculationBreakdown = {
    basePrice: parsedBasePrice,
    conditionMultiplier: validConditionMultiplier,
    priceAfterCondition,
    appliedDefects: sortedDefects,
    totalDiscountPercent,
    priceBeforeClamp,
    minimumEnforced,
  };

  return {
    finalPrice,
    breakdown,
  };
}

/**
 * Helper function to create a minimum offer result when inputs are invalid.
 * Used as a fallback when base price is invalid.
 *
 * @private
 */
function createMinimumOfferResult(
  basePrice: number,
  conditionMultiplier: number,
  _selectedDefects: DefectAdjustment[],
  minimumOffer: number
): CalculationResult {
  return {
    finalPrice: minimumOffer,
    breakdown: {
      basePrice: parseFloat(String(basePrice)) || 0,
      conditionMultiplier: conditionMultiplier || 1.0,
      priceAfterCondition: 0,
      appliedDefects: [],
      totalDiscountPercent: 0,
      priceBeforeClamp: 0,
      minimumEnforced: true,
    },
  };
}

/**
 * Format a price as currency string with 2 decimal places.
 *
 * @param price - Price to format
 * @param currency - ISO 4217 currency code (default: "USD")
 * @param locale - Locale for formatting (default: "en-US")
 * @returns Formatted currency string
 *
 * @example
 * formatCurrency(50.6, "USD") // "$50.60"
 * formatCurrency(1234.5, "EUR", "de-DE") // "1.234,50 €"
 */
export function formatCurrency(
  price: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  } catch (error) {
    // Fallback if Intl fails
    console.error('[formatCurrency] Error formatting:', error);
    return `$${price.toFixed(2)}`;
  }
}

/**
 * Calculate the effective discount rate from multiplicative cascading.
 * This shows the actual discount percentage after applying all defects.
 *
 * @param selectedDefects - Array of selected defects
 * @returns Effective discount percentage (0-100)
 *
 * @example
 * // Two 50% defects = 75% effective discount (not 100%)
 * // Because: 1 * 0.5 * 0.5 = 0.25 → 75% off
 * calculateEffectiveDiscount([
 *   { id: 'a', percent: 50 },
 *   { id: 'b', percent: 50 }
 * ]) // Returns 75
 */
export function calculateEffectiveDiscount(
  selectedDefects: DefectAdjustment[]
): number {
  let multiplier = 1.0;

  for (const defect of selectedDefects) {
    const discountMultiplier = 1 - defect.percent / 100;
    multiplier *= discountMultiplier;
  }

  // Effective discount = 1 - final_multiplier
  const effectiveDiscount = (1 - multiplier) * 100;

  return Math.round(effectiveDiscount * 100) / 100; // Round to 2 decimals
}
