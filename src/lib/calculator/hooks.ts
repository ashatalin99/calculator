/**
 * React Hooks for Offer Calculator
 *
 * This module contains custom React hooks for managing calculator state.
 * The main hook (useOfferCalculator) handles all state management and
 * calculation logic for the calculator component.
 *
 * @module hooks
 */

'use client';

import { useState, useMemo, useCallback } from 'react';
import type {
  CalculatorConfig,
  DefectAdjustment,
  ConditionTier,
  UseOfferCalculatorResult,
} from './types';
import { calculateOffer } from './pricing';

/**
 * Custom hook for managing calculator state and calculations.
 *
 * This hook provides:
 * - State management for selected defects and condition
 * - Automatic recalculation when selections change
 * - Memoized derived values (no redundant state)
 * - Type-safe handlers for user interactions
 *
 * @param config - Calculator configuration from CMS
 * @returns State, handlers, and calculation result
 *
 * @example
 * function MyCalculator({ config }) {
 *   const {
 *     selectedDefectIds,
 *     toggleDefect,
 *     calculationResult,
 *     currentCondition
 *   } = useOfferCalculator(config);
 *
 *   return (
 *     <div>
 *       <p>Price: ${calculationResult.finalPrice}</p>
 *       <button onClick={() => toggleDefect('check1')}>
 *         Toggle Defect
 *       </button>
 *     </div>
 *   );
 * }
 */
export function useOfferCalculator(
  config: CalculatorConfig
): UseOfferCalculatorResult {
  // =========================================================================
  // STATE
  // =========================================================================

  // Set of selected defect IDs (using Set for O(1) lookups)
  const [selectedDefectIds, setSelectedDefectIds] = useState<Set<string>>(
    new Set()
  );

  // Currently selected condition tier ID
  // Default to first condition marked as default, or first in array
  const [selectedConditionId, setSelectedConditionId] = useState<string>(() => {
    const defaultCondition = config.conditions.find((c) => c.isDefault);
    return defaultCondition?.id || config.conditions[0]?.id || '';
  });

  // Whether defects section is visible (user toggle)
  const [hasDefects, setHasDefects] = useState<boolean>(false);

  // =========================================================================
  // DERIVED VALUES (computed, not stored)
  // =========================================================================

  /**
   * Array of currently selected defects (filtered from config).
   * Memoized to prevent recalculation on every render.
   */
  const selectedDefects = useMemo<DefectAdjustment[]>(() => {
    return config.defects.filter((defect) => selectedDefectIds.has(defect.id));
  }, [config.defects, selectedDefectIds]);

  /**
   * Current condition tier object.
   * Fallback to first condition if selected ID is invalid.
   */
  const currentCondition = useMemo<ConditionTier>(() => {
    const found = config.conditions.find((c) => c.id === selectedConditionId);
    if (found) return found;

    // Fallback to first condition
    const firstCondition = config.conditions[0];
    if (!firstCondition) {
      // Last resort: create a default condition if config is invalid
      return {
        id: 'default',
        label: 'Default',
        percent: 100,
        multiplier: 1.0,
        description: 'Default condition',
        isDefault: true,
      };
    }
    return firstCondition;
  }, [config.conditions, selectedConditionId]);

  /**
   * Current calculation result.
   * Recalculates whenever base price, condition, or defects change.
   */
  const calculationResult = useMemo(() => {
    return calculateOffer(
      config.basePrice,
      currentCondition.multiplier,
      selectedDefects,
      config.minimumOffer
    );
  }, [
    config.basePrice,
    config.minimumOffer,
    currentCondition.multiplier,
    selectedDefects,
  ]);

  // =========================================================================
  // HANDLERS
  // =========================================================================

  /**
   * Toggle a defect selection on/off.
   * Uses functional update to ensure correct state.
   */
  const toggleDefect = useCallback((defectId: string) => {
    setSelectedDefectIds((prev) => {
      const next = new Set(prev);
      if (next.has(defectId)) {
        next.delete(defectId);
      } else {
        next.add(defectId);
      }
      return next;
    });
  }, []);

  /**
   * Select a condition tier.
   * Resets defects when changing condition (matching original behavior).
   */
  const selectCondition = useCallback((conditionId: string) => {
    setSelectedConditionId(conditionId);
    // Reset defects when changing condition
    setSelectedDefectIds(new Set());
    setHasDefects(false);
  }, []);

  /**
   * Toggle defects section visibility.
   * Clears all selected defects when hiding.
   */
  const toggleHasDefects = useCallback(() => {
    setHasDefects((prev) => {
      const newValue = !prev;
      // If hiding defects, clear selections
      if (!newValue) {
        setSelectedDefectIds(new Set());
      }
      return newValue;
    });
  }, []);

  /**
   * Clear all selected defects.
   * Useful for "Reset" button functionality.
   */
  const clearDefects = useCallback(() => {
    setSelectedDefectIds(new Set());
  }, []);

  // =========================================================================
  // RETURN
  // =========================================================================

  return {
    // State
    selectedDefectIds,
    selectedConditionId,
    hasDefects,
    // Handlers
    toggleDefect,
    selectCondition,
    toggleHasDefects,
    clearDefects,
    // Derived values
    calculationResult,
    selectedDefects,
    currentCondition,
  };
}

/**
 * Hook for managing individual defect checkbox state.
 * This is a micro-hook that can be used within DefectCheckbox component.
 *
 * @param defectId - ID of the defect
 * @param isSelected - Whether this defect is currently selected
 * @param onToggle - Callback when checkbox is toggled
 * @returns Checkbox props and handlers
 *
 * @example
 * function DefectCheckbox({ defect, isSelected, onToggle }) {
 *   const { checked, handleChange } = useDefectCheckbox(
 *     defect.id,
 *     isSelected,
 *     onToggle
 *   );
 *
 *   return <input type="checkbox" checked={checked} onChange={handleChange} />;
 * }
 */
export function useDefectCheckbox(
  defectId: string,
  isSelected: boolean,
  onToggle: (defectId: string) => void
) {
  const handleChange = useCallback(() => {
    onToggle(defectId);
  }, [defectId, onToggle]);

  return {
    checked: isSelected,
    handleChange,
  };
}
