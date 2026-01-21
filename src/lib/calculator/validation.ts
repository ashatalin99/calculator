/**
 * Config Validation and Normalization
 *
 * This module validates and normalizes calculator configuration from CMS.
 * Handles missing fields, invalid data types, and edge cases gracefully.
 *
 * @module validation
 */

import type {
  CalculatorConfig,
  DefectAdjustment,
  ConditionTier,
  DeviceInfo,
  ValidationError,
} from './types';

/**
 * Normalize raw CMS data into a valid CalculatorConfig.
 *
 * This function is defensive and handles various edge cases:
 * - Missing or null fields (uses defaults)
 * - String numbers (parses to floats)
 * - Invalid arrays (filters out bad items)
 * - Out-of-range percentages (clamps to 0-100)
 *
 * @param raw - Raw data from CMS (unknown shape)
 * @returns Normalized and validated config
 *
 * @example
 * const raw = {
 *   basePrice: "230",
 *   defects: [{ id: "check1", label: "Test", percent: "60" }],
 *   // ... other fields
 * };
 * const config = normalizeConfig(raw);
 * // config.basePrice is now a number: 230
 */
export function normalizeConfig(raw: any): CalculatorConfig {
  // Parse and validate base price
  const basePrice = parseFloat(raw?.basePrice);
  const validBasePrice =
    !isNaN(basePrice) && isFinite(basePrice) && basePrice > 0
      ? basePrice
      : 1.0;

  // Default currency
  const currency =
    typeof raw?.currency === 'string' && raw.currency.length > 0
      ? raw.currency
      : 'USD';

  // Normalize defects array
  const defects = normalizeDefects(raw?.defects);

  // Normalize conditions array
  const conditions = normalizeConditions(raw?.conditions);

  // Normalize device info
  const device = normalizeDeviceInfo(raw?.device);

  // Parse and validate minimum offer
  const minimumOffer = parseFloat(raw?.minimumOffer);
  const validMinimumOffer =
    !isNaN(minimumOffer) && isFinite(minimumOffer) && minimumOffer > 0
      ? minimumOffer
      : 1.0;

  return {
    basePrice: validBasePrice,
    currency,
    defects,
    conditions,
    device,
    minimumOffer: validMinimumOffer,
  };
}

/**
 * Normalize defects array from CMS.
 * Filters out invalid items and normalizes percentages.
 *
 * @private
 */
function normalizeDefects(raw: any): DefectAdjustment[] {
  if (!Array.isArray(raw)) {
    console.warn('[normalizeConfig] Defects is not an array:', raw);
    return [];
  }

  return raw
    .filter((item) => {
      // Must have id and label
      if (!item?.id || typeof item.label !== 'string') {
        console.warn('[normalizeConfig] Invalid defect (missing id/label):', item);
        return false;
      }
      return true;
    })
    .map((item) => {
      // Parse and clamp percent to 0-100
      const percent = parseFloat(item.percent);
      const validPercent =
        !isNaN(percent) && isFinite(percent)
          ? Math.max(0, Math.min(100, percent))
          : 0;

      const defect: DefectAdjustment = {
        id: String(item.id),
        label: String(item.label),
        percent: validPercent,
      };

      // Only include optional properties if they exist
      if (item.description) {
        defect.description = String(item.description);
      }
      if (item.category) {
        defect.category = String(item.category);
      }

      return defect;
    });
}

/**
 * Normalize conditions array from CMS.
 * Computes multiplier from percent value.
 *
 * IMPORTANT: CMS stores "percent" as whole numbers (75, 85, 100, 120).
 * This function computes "multiplier" = percent / 100
 *
 * @private
 */
function normalizeConditions(raw: any): ConditionTier[] {
  if (!Array.isArray(raw)) {
    console.warn('[normalizeConfig] Conditions is not an array:', raw);
    return createDefaultConditions();
  }

  const normalized = raw
    .filter((item) => {
      // Must have id and label
      if (!item?.id || !item?.label) {
        console.warn('[normalizeConfig] Invalid condition (missing id/label):', item);
        return false;
      }
      return true;
    })
    .map((item) => {
      // Parse percent value (e.g., 75, 85, 100, 120)
      const percent = parseFloat(item.percent);
      const validPercent =
        !isNaN(percent) && isFinite(percent) && percent > 0 ? percent : 100;

      // Compute multiplier: percent / 100
      const multiplier = validPercent / 100;

      const condition: ConditionTier = {
        id: String(item.id),
        label: String(item.label),
        percent: validPercent,
        multiplier,
        description: item.description ? String(item.description) : '',
      };

      // Only include isDefault if it's explicitly true
      if (item.isDefault) {
        condition.isDefault = true;
      }

      return condition;
    });

  // If no conditions were valid, return defaults
  if (normalized.length === 0) {
    return createDefaultConditions();
  }

  return normalized;
}

/**
 * Create default condition tiers when CMS data is missing.
 *
 * @private
 */
function createDefaultConditions(): ConditionTier[] {
  return [
    {
      id: 'flawless',
      label: 'Flawless',
      percent: 100,
      multiplier: 1.0,
      description: 'Like New, no visible signs of previous usage.',
      isDefault: true,
    },
  ];
}

/**
 * Normalize device info from CMS.
 *
 * @private
 */
function normalizeDeviceInfo(raw: any): DeviceInfo {
  return {
    id: raw?.id !== undefined ? String(raw.id) : 'unknown',
    model: raw?.model ? String(raw.model) : 'Unknown Device',
    type: raw?.type ? String(raw.type) : 'device',
  };
}

/**
 * Validate a normalized config and return any errors/warnings.
 *
 * This is run AFTER normalization to check for business logic issues.
 *
 * @param config - Normalized config to validate
 * @returns Array of validation errors (empty if valid)
 *
 * @example
 * const config = normalizeConfig(rawData);
 * const errors = validateConfig(config);
 * if (errors.length > 0) {
 *   console.error('Config validation failed:', errors);
 * }
 */
export function validateConfig(config: CalculatorConfig): ValidationError[] {
  const errors: ValidationError[] = [];

  // Check base price
  if (config.basePrice <= 0) {
    errors.push({
      field: 'basePrice',
      message: 'Base price must be positive',
      severity: 'error',
    });
  }

  // Check minimum offer
  if (config.minimumOffer <= 0) {
    errors.push({
      field: 'minimumOffer',
      message: 'Minimum offer must be positive',
      severity: 'error',
    });
  }

  // Warn if no defects configured
  if (config.defects.length === 0) {
    errors.push({
      field: 'defects',
      message: 'No defects configured',
      severity: 'warning',
    });
  }

  // Warn if no conditions configured
  if (config.conditions.length === 0) {
    errors.push({
      field: 'conditions',
      message: 'No conditions configured',
      severity: 'error',
    });
  }

  // Check for duplicate defect IDs
  const defectIds = new Set<string>();
  for (const defect of config.defects) {
    if (defectIds.has(defect.id)) {
      errors.push({
        field: 'defects',
        message: `Duplicate defect ID: ${defect.id}`,
        severity: 'error',
      });
    }
    defectIds.add(defect.id);
  }

  // Check for duplicate condition IDs
  const conditionIds = new Set<string>();
  for (const condition of config.conditions) {
    if (conditionIds.has(condition.id)) {
      errors.push({
        field: 'conditions',
        message: `Duplicate condition ID: ${condition.id}`,
        severity: 'error',
      });
    }
    conditionIds.add(condition.id);
  }

  // Check that at least one condition is marked as default
  const hasDefault = config.conditions.some((c) => c.isDefault);
  if (!hasDefault && config.conditions.length > 0) {
    errors.push({
      field: 'conditions',
      message: 'No condition marked as default',
      severity: 'warning',
    });
  }

  return errors;
}

/**
 * Check if validation errors contain any errors (vs warnings).
 *
 * @param errors - Validation errors array
 * @returns True if there are any errors (not just warnings)
 */
export function hasErrors(errors: ValidationError[]): boolean {
  return errors.some((e) => e.severity === 'error');
}

/**
 * Format validation errors for display.
 *
 * @param errors - Validation errors array
 * @returns Formatted error message string
 */
export function formatValidationErrors(errors: ValidationError[]): string {
  if (errors.length === 0) {
    return '';
  }

  return errors
    .map((error) => {
      const prefix = error.severity === 'error' ? '❌' : '⚠️';
      return `${prefix} ${error.field}: ${error.message}`;
    })
    .join('\n');
}
