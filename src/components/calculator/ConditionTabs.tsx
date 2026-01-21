/**
 * ConditionTabs Component
 *
 * Tab navigation for selecting device condition tiers.
 * Implements accessible tab pattern with ARIA roles.
 */

'use client';

import { useCallback } from 'react';
import type { ConditionTier } from '@/lib/calculator/types';

interface ConditionTabsProps {
  /** Available condition tiers from CMS */
  conditions: ConditionTier[];

  /** Currently selected condition ID */
  selectedConditionId: string;

  /** Callback when condition is selected */
  onSelectCondition: (conditionId: string) => void;

  /** Additional CSS classes */
  className?: string;
}

/**
 * Tab navigation for selecting device condition.
 *
 * Features:
 * - Accessible tab pattern (ARIA tablist/tab/tabpanel roles)
 * - Keyboard navigation (Arrow keys, Home, End)
 * - Visual active state
 * - Condition descriptions as tooltips
 *
 * @example
 * <ConditionTabs
 *   conditions={config.conditions}
 *   selectedConditionId={selectedConditionId}
 *   onSelectCondition={selectCondition}
 * />
 */
export function ConditionTabs({
  conditions,
  selectedConditionId,
  onSelectCondition,
  className = '',
}: ConditionTabsProps) {
  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, currentIndex: number) => {
      let newIndex = currentIndex;

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          event.preventDefault();
          newIndex = (currentIndex + 1) % conditions.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          event.preventDefault();
          newIndex =
            currentIndex === 0 ? conditions.length - 1 : currentIndex - 1;
          break;
        case 'Home':
          event.preventDefault();
          newIndex = 0;
          break;
        case 'End':
          event.preventDefault();
          newIndex = conditions.length - 1;
          break;
        default:
          return;
      }

      const nextCondition = conditions[newIndex];
      if (nextCondition) {
        onSelectCondition(nextCondition.id);
      }
    },
    [conditions, onSelectCondition]
  );

  return (
    <div className={`condition-tabs ${className}`}>
      <div
        role="tablist"
        aria-label="Device condition"
        className="condition-tabs__list"
      >
        {conditions.map((condition, index) => {
          const isSelected = condition.id === selectedConditionId;

          return (
            <button
              key={condition.id}
              role="tab"
              aria-selected={isSelected}
              aria-controls={`condition-panel-${condition.id}`}
              id={`condition-tab-${condition.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectCondition(condition.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`condition-tabs__tab ${
                isSelected ? 'condition-tabs__tab--active' : ''
              }`}
              title={condition.description}
            >
              <span className="condition-tabs__tab-label">
                {condition.label}
              </span>
              <span className="condition-tabs__tab-multiplier">
                {condition.percent}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab panels (descriptions) */}
      {conditions.map((condition) => {
        const isSelected = condition.id === selectedConditionId;

        return (
          <div
            key={condition.id}
            role="tabpanel"
            id={`condition-panel-${condition.id}`}
            aria-labelledby={`condition-tab-${condition.id}`}
            hidden={!isSelected}
            className="condition-tabs__panel"
          >
            <p className="condition-tabs__description">
              {condition.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Compact condition selector (dropdown instead of tabs).
 * Useful for mobile or when space is limited.
 *
 * @example
 * <CompactConditionSelector
 *   conditions={config.conditions}
 *   selectedConditionId={selectedConditionId}
 *   onSelectCondition={selectCondition}
 * />
 */
export function CompactConditionSelector({
  conditions,
  selectedConditionId,
  onSelectCondition,
  className = '',
}: ConditionTabsProps) {
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onSelectCondition(event.target.value);
  };

  const selectedCondition = conditions.find(
    (c) => c.id === selectedConditionId
  );

  return (
    <div className={`condition-selector ${className}`}>
      <label htmlFor="condition-select" className="condition-selector__label">
        Device Condition:
      </label>

      <select
        id="condition-select"
        value={selectedConditionId}
        onChange={handleChange}
        className="condition-selector__select"
        aria-describedby="condition-description"
      >
        {conditions.map((condition) => (
          <option key={condition.id} value={condition.id}>
            {condition.label} ({condition.percent}%)
          </option>
        ))}
      </select>

      {selectedCondition && (
        <p
          id="condition-description"
          className="condition-selector__description"
        >
          {selectedCondition.description}
        </p>
      )}
    </div>
  );
}
