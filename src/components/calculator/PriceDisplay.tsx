/**
 * PriceDisplay Component
 *
 * Displays the calculated offer price with optional breakdown details.
 * Shows warning if minimum price was enforced.
 */

'use client';

import type { CalculationResult } from '@/lib/calculator/types';
import { formatCurrency } from '@/lib/calculator/pricing';

interface PriceDisplayProps {
  /** Calculation result from calculateOffer */
  result: CalculationResult;

  /** ISO 4217 currency code (e.g., "USD") */
  currency?: string;

  /** Locale for number formatting (e.g., "en-US") */
  locale?: string;

  /** Whether to show detailed breakdown */
  showBreakdown?: boolean;

  /** Additional CSS classes */
  className?: string;
}

/**
 * Display the calculated offer price.
 *
 * Features:
 * - Formatted currency display
 * - Optional detailed breakdown
 * - Warning when minimum price enforced
 * - Accessibility (aria-live for price updates)
 *
 * @example
 * <PriceDisplay
 *   result={calculationResult}
 *   currency="USD"
 *   showBreakdown={true}
 * />
 */
export function PriceDisplay({
  result,
  currency = 'USD',
  locale = 'en-US',
  showBreakdown = false,
  className = '',
}: PriceDisplayProps) {
  const { finalPrice, breakdown } = result;

  // Format the final price
  const formattedPrice = formatCurrency(finalPrice, currency, locale);

  return (
    <div className={`price-display ${className}`}>
      {/* Main Price Display */}
      <div className="price-display__main">
        <span className="price-display__label">Your Offer:</span>
        <span
          className="price-display__value"
          aria-live="polite"
          aria-atomic="true"
        >
          {formattedPrice}
        </span>
      </div>

      {/* Minimum Price Warning */}
      {breakdown.minimumEnforced && (
        <div
          className="price-display__warning"
          role="alert"
          aria-live="assertive"
        >
          ⚠️ Minimum offer of {formatCurrency(finalPrice, currency, locale)}{' '}
          enforced
        </div>
      )}

      {/* Optional Breakdown */}
      {showBreakdown && (
        <div className="price-display__breakdown">
          <h4>Calculation Breakdown</h4>

          <dl className="price-display__breakdown-list">
            <dt>Base Price:</dt>
            <dd>{formatCurrency(breakdown.basePrice, currency, locale)}</dd>

            <dt>Condition Multiplier:</dt>
            <dd>{breakdown.conditionMultiplier.toFixed(2)}x</dd>

            <dt>Price After Condition:</dt>
            <dd>
              {formatCurrency(breakdown.priceAfterCondition, currency, locale)}
            </dd>

            {breakdown.appliedDefects.length > 0 && (
              <>
                <dt>Applied Defects:</dt>
                <dd>
                  <ul>
                    {breakdown.appliedDefects.map((defect) => (
                      <li key={defect.id}>
                        {defect.label} ({defect.percent}%)
                      </li>
                    ))}
                  </ul>
                </dd>

                <dt>Total Discount (additive):</dt>
                <dd>{breakdown.totalDiscountPercent.toFixed(2)}%</dd>
              </>
            )}

            <dt>Price Before Minimum:</dt>
            <dd>
              {formatCurrency(breakdown.priceBeforeClamp, currency, locale)}
            </dd>

            <dt>Final Offer:</dt>
            <dd>
              <strong>{formattedPrice}</strong>
            </dd>
          </dl>
        </div>
      )}
    </div>
  );
}

/**
 * Compact price display variant (just the number).
 * Useful for inline display or mobile views.
 */
export function CompactPriceDisplay({
  result,
  currency = 'USD',
  locale = 'en-US',
  className = '',
}: Omit<PriceDisplayProps, 'showBreakdown'>) {
  const formattedPrice = formatCurrency(result.finalPrice, currency, locale);

  return (
    <span
      className={`price-display--compact ${className}`}
      aria-live="polite"
      aria-atomic="true"
    >
      {formattedPrice}
    </span>
  );
}
