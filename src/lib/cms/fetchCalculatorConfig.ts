/**
 * CMS Data Fetcher for Calculator Configuration
 *
 * This module handles fetching calculator configuration from the CMS.
 * It includes caching, error handling, and data normalization.
 *
 * @module cms/fetchCalculatorConfig
 */

import type { CalculatorConfig } from '../calculator/types';
import {
  normalizeConfig,
  validateConfig,
  hasErrors,
  formatValidationErrors,
} from '../calculator/validation';

/**
 * Fetch calculator configuration from CMS.
 *
 * This function:
 * 1. Fetches data from CMS API endpoint
 * 2. Normalizes the data (handles missing/invalid fields)
 * 3. Validates the normalized config
 * 4. Throws if critical errors found
 * 5. Returns normalized config
 *
 * Uses Next.js fetch caching (ISR) with 1-hour revalidation.
 *
 * @param deviceId - Device ID to fetch config for
 * @returns Normalized calculator config
 * @throws Error if fetch fails or data is critically invalid
 *
 * @example
 * // In a Server Component:
 * const config = await fetchCalculatorConfig("7885");
 */
export async function fetchCalculatorConfig(
  deviceId: string
): Promise<CalculatorConfig> {
  // Build API URL
  // TODO: Replace with your actual CMS API endpoint
  const apiUrl = process.env.CALCULATOR_API_URL || '/api/calculator/config';
  const url = `${apiUrl}?deviceId=${encodeURIComponent(deviceId)}`;

  try {
    // Fetch with optional Next.js caching
    // The 'next' property is a Next.js extension to fetch
    const response = await fetch(url, {
      next: {
        revalidate: 3600, // Cache for 1 hour
        tags: [`calculator-config-${deviceId}`], // For on-demand revalidation
      },
    });

    // Handle HTTP errors
    if (!response.ok) {
      throw new Error(
        `Failed to fetch calculator config: ${response.status} ${response.statusText}`
      );
    }

    // Parse JSON
    const rawData = await response.json();

    // Normalize data (defensive parsing)
    const config = normalizeConfig(rawData);

    // Validate normalized data
    const validationErrors = validateConfig(config);

    // Log warnings (non-critical)
    const warnings = validationErrors.filter((e) => e.severity === 'warning');
    if (warnings.length > 0) {
      console.warn(
        '[fetchCalculatorConfig] Validation warnings:',
        formatValidationErrors(warnings)
      );
    }

    // Throw on critical errors
    if (hasErrors(validationErrors)) {
      const errorMessage = formatValidationErrors(
        validationErrors.filter((e) => e.severity === 'error')
      );
      throw new Error(
        `Calculator config validation failed:\n${errorMessage}`
      );
    }

    return config;
  } catch (error) {
    // Log error for monitoring
    console.error('[fetchCalculatorConfig] Error fetching config:', error);

    // Re-throw with context
    throw new Error(
      `Failed to load calculator configuration for device ${deviceId}: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`
    );
  }
}

/**
 * Create mock calculator config for development/testing.
 * This is useful when CMS is not available or for local development.
 *
 * @param deviceId - Device ID (used in mock data)
 * @returns Mock calculator config
 *
 * @example
 * // In development:
 * const config = getMockCalculatorConfig("7885");
 */
export function getMockCalculatorConfig(deviceId: string): CalculatorConfig {
  return {
    basePrice: 230.0,
    currency: 'USD',
    defects: [
      {
        id: 'check1',
        label: "Motherboard issues/Doesn't power on",
        percent: 60,
        description:
          'Select if device has defective MB, BIOS locked, or won\'t boot. Major discount.',
        category: 'critical',
      },
      {
        id: 'check2',
        label: 'Cracked/broken screen',
        percent: 45,
        description:
          'Select if screen has cracks, dead pixels, or display issues.',
        category: 'critical',
      },
      {
        id: 'check3',
        label: 'Hard drive missing/defective',
        percent: 15,
        description: 'Select if HDD/SSD is missing or not working.',
        category: 'hardware',
      },
      {
        id: 'check5',
        label: 'Charger/adapter missing',
        percent: 15,
        description: 'Select if power adapter is not included.',
        category: 'accessories',
      },
      {
        id: 'check6',
        label: 'Battery issues',
        percent: 15,
        description: 'Select if battery doesn\'t hold charge or is swollen.',
        category: 'hardware',
      },
      {
        id: 'check7',
        label: 'Keyboard/touchpad issues',
        percent: 20,
        description: 'Select if keys are missing or input devices not working.',
        category: 'hardware',
      },
      {
        id: 'check11',
        label: 'CPU/processor issues',
        percent: 30,
        description: 'Select if CPU is defective or underperforming.',
        category: 'hardware',
      },
      {
        id: 'check13',
        label: 'RAM issues',
        percent: 15,
        description: 'Select if memory is defective or missing.',
        category: 'hardware',
      },
      {
        id: 'check16',
        label: 'Damaged housing/case',
        percent: 30,
        description: 'Select if case has major dents, cracks, or damage.',
        category: 'cosmetic',
      },
      {
        id: 'check20',
        label: 'Graphics card issues',
        percent: 45,
        description: 'Select if GPU is defective or has display artifacts.',
        category: 'hardware',
      },
      {
        id: 'check4',
        label: 'Optical drive missing/defective',
        percent: 15,
        description: 'Select if CD/DVD drive is missing or not working.',
        category: 'hardware',
      },
      {
        id: 'check9',
        label: 'Overheating issues',
        percent: 30,
        description: 'Select if device overheats or fan doesn\'t work.',
        category: 'hardware',
      },
      {
        id: 'check12',
        label: 'BIOS password locked',
        percent: 70,
        description:
          'Select if device has BIOS password and cannot be reset. Major discount.',
        category: 'critical',
      },
    ],
    conditions: [
      {
        id: 'flawless',
        label: 'Flawless',
        percent: 100,
        multiplier: 1.0,
        description: 'Like New, no visible signs of previous usage.',
        isDefault: true,
      },
      {
        id: 'good',
        label: 'Good',
        percent: 85,
        multiplier: 0.85,
        description:
          'Light signs of use, minor scratches, fully functional. No dents.',
      },
      {
        id: 'fair',
        label: 'Fair',
        percent: 75,
        multiplier: 0.75,
        description:
          'Moderate wear, scratches, scuffs. May have small dents. Fully functional.',
      },
      {
        id: 'poor',
        label: 'Poor',
        percent: 60,
        multiplier: 0.6,
        description:
          'Heavy wear, significant damage. Dents, deep scratches. May have issues.',
      },
    ],
    device: {
      id: deviceId,
      model: 'Dell G15 5510 Intel Core i5 10th Gen',
      type: 'laptop',
    },
    minimumOffer: 1.0,
  };
}

/**
 * Revalidate calculator config cache for a specific device.
 * Use this when CMS data changes and you need to refresh.
 *
 * This requires Next.js App Router with `revalidateTag` support.
 *
 * @param deviceId - Device ID to revalidate
 *
 * @example
 * // In an API route or webhook:
 * await revalidateCalculatorConfig("7885");
 */
export async function revalidateCalculatorConfig(
  deviceId: string
): Promise<void> {
  try {
    // Use Next.js revalidateTag (requires App Router)
    // @ts-expect-error - next/cache is an optional peer dependency
    const { revalidateTag } = await import('next/cache');
    revalidateTag(`calculator-config-${deviceId}`);
    console.log(`[revalidateCalculatorConfig] Cache cleared for ${deviceId}`);
  } catch (error) {
    console.error('[revalidateCalculatorConfig] Error:', error);
    throw error;
  }
}
