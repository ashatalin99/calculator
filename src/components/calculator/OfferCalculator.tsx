/**
 * OfferCalculator - Main Calculator Component
 *
 * Reusable React component for device offer calculation.
 * Integrates all sub-components and manages state via useOfferCalculator hook.
 *
 * Features:
 * - CMS-driven configuration
 * - Multiplicative cascading discounts
 * - Order-independent calculations
 * - Minimum price enforcement ($1.00)
 * - Accessible UI with ARIA support
 * - Hidden form inputs for backend submission
 */

'use client';

import type { CalculatorConfig } from '@/lib/calculator/types';
import { useOfferCalculator } from '@/lib/calculator/hooks';
import { ConditionTabs } from './ConditionTabs';
import { DefectCheckboxList } from './DefectCheckbox';
import { PriceDisplay } from './PriceDisplay';
import styles from './calculator.module.css';

interface OfferCalculatorProps {
  /** Calculator configuration from CMS */
  config: CalculatorConfig;

  /** Whether to show calculation breakdown */
  showBreakdown?: boolean;

  /** Additional CSS classes */
  className?: string;

  /** Name for hidden form inputs (for backend submission) */
  formFieldPrefix?: string;
}

/**
 * Main Offer Calculator Component.
 *
 * This is the primary component that should be used in your pages.
 * It handles all state management internally via the useOfferCalculator hook.
 *
 * @example
 * // In your page component:
 * import { OfferCalculator } from '@/components/calculator/OfferCalculator';
 *
 * export default function CalculatorPage({ config }) {
 *   return <OfferCalculator config={config} />;
 * }
 */
export function OfferCalculator({
  config,
  showBreakdown = false,
  className = '',
  formFieldPrefix = '',
}: OfferCalculatorProps) {
  // =========================================================================
  // STATE & HANDLERS (via hook)
  // =========================================================================

  const {
    selectedDefectIds,
    selectedConditionId,
    hasDefects,
    toggleDefect,
    selectCondition,
    toggleHasDefects,
    calculationResult,
    currentCondition,
  } = useOfferCalculator(config);

  // =========================================================================
  // RENDER
  // =========================================================================

  return (
    <div className={`${styles.calculator} ${className}`}>
      {/* Device Info Header */}
      <div className={styles.calculator__header}>
        <h2 className={styles.calculator__title}>
          Get an Offer for Your {config.device.model}
        </h2>
        <p className={styles.calculator__subtitle}>
          Select your device condition and any defects to see your offer.
        </p>
      </div>

      {/* Condition Selection */}
      <section className={styles.calculator__section}>
        <h3 className={styles.calculator__sectionTitle}>
          1. Select Device Condition
        </h3>
        <ConditionTabs
          conditions={config.conditions}
          selectedConditionId={selectedConditionId}
          onSelectCondition={selectCondition}
        />
      </section>

      {/* Defects Toggle */}
      <section className={styles.calculator__section}>
        <h3 className={styles.calculator__sectionTitle}>
          2. Does Your Device Have Any Defects?
        </h3>

        <div className={styles.calculator__defectsToggle}>
          <label className={styles.calculator__radioLabel}>
            <input
              type="radio"
              name="has_defects"
              value="no"
              checked={!hasDefects}
              onChange={() => {
                if (hasDefects) toggleHasDefects();
              }}
              className={styles.calculator__radioInput}
            />
            <span>No defects</span>
          </label>

          <label className={styles.calculator__radioLabel}>
            <input
              type="radio"
              name="has_defects"
              value="yes"
              checked={hasDefects}
              onChange={() => {
                if (!hasDefects) toggleHasDefects();
              }}
              className={styles.calculator__radioInput}
            />
            <span>Yes, has defects</span>
          </label>
        </div>
      </section>

      {/* Defects List (conditional) */}
      {hasDefects && config.defects.length > 0 && (
        <section
          className={styles.calculator__section}
          data-testid="defects-section"
        >
          <h3 className={styles.calculator__sectionTitle}>
            3. Select All Defects
          </h3>
          <p className={styles.calculator__hint}>
            Select all that apply. Order doesn&apos;t matter.
          </p>

          <DefectCheckboxList
            defects={config.defects}
            selectedDefectIds={selectedDefectIds}
            onToggle={toggleDefect}
            groupByCategory={false}
          />
        </section>
      )}

      {/* Price Display */}
      <section className={styles.calculator__section}>
        <PriceDisplay
          result={calculationResult}
          currency={config.currency}
          showBreakdown={showBreakdown}
        />
      </section>

      {/* Hidden Form Inputs for Backend Submission */}
      <HiddenFormInputs
        finalPrice={calculationResult.finalPrice}
        conditionId={currentCondition.id}
        selectedDefectIds={Array.from(selectedDefectIds)}
        deviceId={String(config.device.id)}
        fieldPrefix={formFieldPrefix}
      />
    </div>
  );
}

/**
 * Hidden form inputs for backend submission.
 * These inputs are used when the calculator is part of a form.
 *
 * @private
 */
function HiddenFormInputs({
  finalPrice,
  conditionId,
  selectedDefectIds,
  deviceId,
  fieldPrefix = '',
}: {
  finalPrice: number;
  conditionId: string;
  selectedDefectIds: string[];
  deviceId: string;
  fieldPrefix?: string;
}) {
  const prefix = fieldPrefix ? `${fieldPrefix}_` : '';

  return (
    <>
      {/* Final calculated price */}
      <input
        type="hidden"
        name={`${prefix}device_price`}
        value={finalPrice.toFixed(2)}
      />

      {/* Selected condition */}
      <input
        type="hidden"
        name={`${prefix}gadget_cosmetic_condition`}
        value={conditionId}
      />

      {/* Selected defects (as JSON array string) */}
      <input
        type="hidden"
        name={`${prefix}selected_defects`}
        value={JSON.stringify(selectedDefectIds)}
      />

      {/* Device ID for reference */}
      <input type="hidden" name={`${prefix}device_id`} value={deviceId} />
    </>
  );
}

/**
 * Error boundary component for calculator.
 * Displays user-friendly error message if calculator fails.
 */
export function CalculatorErrorBoundary({
  error,
  reset,
}: {
  error: Error;
  reset?: () => void;
}) {
  return (
    <div className={styles.calculator__error}>
      <h2>Calculator Error</h2>
      <p>
        We&apos;re sorry, but the calculator encountered an error. Please try
        again or contact support.
      </p>
      {reset && (
        <button onClick={reset} className={styles.calculator__errorButton}>
          Try Again
        </button>
      )}
      {process.env.NODE_ENV === 'development' && (
        <details className={styles.calculator__errorDetails}>
          <summary>Error Details (dev only)</summary>
          <pre>{error.message}</pre>
          <pre>{error.stack}</pre>
        </details>
      )}
    </div>
  );
}
