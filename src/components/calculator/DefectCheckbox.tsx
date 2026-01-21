/**
 * DefectCheckbox Component
 *
 * Individual defect checkbox with label, tooltip, and accessibility support.
 */

'use client';

import { useState } from 'react';
import type { DefectAdjustment } from '@/lib/calculator/types';
import { useDefectCheckbox } from '@/lib/calculator/hooks';

interface DefectCheckboxProps {
  /** Defect data from CMS */
  defect: DefectAdjustment;

  /** Whether this defect is currently selected */
  isSelected: boolean;

  /** Callback when checkbox is toggled */
  onToggle: (defectId: string) => void;

  /** Whether the checkbox is disabled */
  disabled?: boolean;

  /** Additional CSS classes */
  className?: string;
}

/**
 * Individual defect checkbox with tooltip support.
 *
 * Features:
 * - Accessible checkbox with label
 * - Optional tooltip on hover
 * - Keyboard navigation support
 * - ARIA attributes for screen readers
 *
 * @example
 * <DefectCheckbox
 *   defect={defect}
 *   isSelected={selectedDefectIds.has(defect.id)}
 *   onToggle={toggleDefect}
 * />
 */
export function DefectCheckbox({
  defect,
  isSelected,
  onToggle,
  disabled = false,
  className = '',
}: DefectCheckboxProps) {
  const { checked, handleChange } = useDefectCheckbox(
    defect.id,
    isSelected,
    onToggle
  );

  // Tooltip visibility state
  const [tooltipVisible, setTooltipVisible] = useState(false);

  // Generate unique IDs for accessibility
  const checkboxId = `defect-${defect.id}`;
  const tooltipId = defect.description
    ? `defect-tooltip-${defect.id}`
    : undefined;

  return (
    <div className={`defect-checkbox ${className}`}>
      <label
        htmlFor={checkboxId}
        className="defect-checkbox__label"
        onMouseEnter={() => setTooltipVisible(true)}
        onMouseLeave={() => setTooltipVisible(false)}
        onFocus={() => setTooltipVisible(true)}
        onBlur={() => setTooltipVisible(false)}
      >
        <input
          type="checkbox"
          id={checkboxId}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          aria-describedby={tooltipId}
          className="defect-checkbox__input"
        />

        <span className="defect-checkbox__text">
          {defect.label}
          <span className="defect-checkbox__percent">
            {' '}
            ({defect.percent}% off)
          </span>
        </span>

        {/* Info icon for tooltip indicator */}
        {defect.description && (
          <span className="defect-checkbox__info-icon" aria-hidden="true">
            ℹ️
          </span>
        )}
      </label>

      {/* Tooltip */}
      {defect.description && tooltipVisible && (
        <div
          id={tooltipId}
          role="tooltip"
          className="defect-checkbox__tooltip"
          aria-hidden={!tooltipVisible}
        >
          {defect.description}
        </div>
      )}
    </div>
  );
}

/**
 * List of defect checkboxes grouped by category.
 * Useful for organizing many defects.
 *
 * @example
 * <DefectCheckboxList
 *   defects={config.defects}
 *   selectedDefectIds={selectedDefectIds}
 *   onToggle={toggleDefect}
 *   groupByCategory={true}
 * />
 */
export function DefectCheckboxList({
  defects,
  selectedDefectIds,
  onToggle,
  disabled = false,
  groupByCategory = false,
  className = '',
}: {
  defects: DefectAdjustment[];
  selectedDefectIds: Set<string>;
  onToggle: (defectId: string) => void;
  disabled?: boolean;
  groupByCategory?: boolean;
  className?: string;
}) {
  if (!groupByCategory) {
    // Simple flat list
    return (
      <div className={`defect-checkbox-list ${className}`}>
        {defects.map((defect) => (
          <DefectCheckbox
            key={defect.id}
            defect={defect}
            isSelected={selectedDefectIds.has(defect.id)}
            onToggle={onToggle}
            disabled={disabled}
          />
        ))}
      </div>
    );
  }

  // Group by category
  const grouped = defects.reduce(
    (acc, defect) => {
      const category = defect.category || 'other';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(defect);
      return acc;
    },
    {} as Record<string, DefectAdjustment[]>
  );

  return (
    <div className={`defect-checkbox-list defect-checkbox-list--grouped ${className}`}>
      {Object.entries(grouped).map(([category, categoryDefects]) => (
        <div key={category} className="defect-checkbox-list__group">
          <h4 className="defect-checkbox-list__group-title">
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </h4>
          {categoryDefects.map((defect) => (
            <DefectCheckbox
              key={defect.id}
              defect={defect}
              isSelected={selectedDefectIds.has(defect.id)}
              onToggle={onToggle}
              disabled={disabled}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
