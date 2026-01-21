/**
 * Unit Tests for Calculator Pricing Logic
 *
 * Tests the core calculation algorithm (multiplicative cascading).
 * Ported from calculator.test.js and enhanced with TypeScript.
 *
 * Run with: npm test or vitest
 */

import { describe, it, expect } from 'vitest';
import { calculateOffer, calculateEffectiveDiscount } from '../../src/lib/calculator/pricing';
import type { DefectAdjustment } from '../../src/lib/calculator/types';

// ============================================================================
// TEST CONFIGURATION
// ============================================================================

const TEST_CONFIG = {
  basePrice: 230.0,
  defects: {
    motherboard: { id: 'check1', label: 'Motherboard issues', percent: 60 },
    screen: { id: 'check2', label: 'Cracked screen', percent: 45 },
    hdd: { id: 'check3', label: 'Hard drive', percent: 15 },
    adapter: { id: 'check5', label: 'Adapter missing', percent: 15 },
    battery: { id: 'check6', label: 'Battery issues', percent: 15 },
    keyboard: { id: 'check7', label: 'Keyboard issues', percent: 20 },
    cpu: { id: 'check11', label: 'CPU issues', percent: 30 },
    ram: { id: 'check13', label: 'RAM issues', percent: 15 },
    housing: { id: 'check16', label: 'Damaged housing', percent: 30 },
    graphics: { id: 'check20', label: 'Graphics issues', percent: 45 },
    optical: { id: 'check4', label: 'Optical drive', percent: 15 },
    overheating: { id: 'check9', label: 'Overheating', percent: 30 },
    bios: { id: 'check12', label: 'BIOS locked', percent: 70 },
  },
};

// Helper to assert close match with tolerance
function assertClose(actual: number, expected: number, tolerance = 0.01) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

// ============================================================================
// TEST SUITE 1: MINIMUM PRICE ENFORCEMENT
// ============================================================================

describe('Minimum Price Enforcement', () => {
  it('enforces minimum price of $1.00 with single extreme discount', () => {
    const result = calculateOffer(10, 1.0, [{ id: 'test', label: 'Test', percent: 95 }], 1.0);
    expect(result.finalPrice).toBe(1.0);
    expect(result.breakdown.minimumEnforced).toBe(true);
  });

  it('enforces minimum price when all defects selected', () => {
    const allDefects = Object.values(TEST_CONFIG.defects);
    const result = calculateOffer(TEST_CONFIG.basePrice, 1.0, allDefects, 1.0);
    // With multiplicative cascading, all 13 defects ≈ $1.02
    assertClose(result.finalPrice, 1.02, 0.01);
    expect(result.finalPrice).toBeGreaterThanOrEqual(1.0);
  });

  it('enforces minimum with 100% discount', () => {
    const result = calculateOffer(100, 1.0, [{ id: 'test', label: 'Test', percent: 100 }], 1.0);
    expect(result.finalPrice).toBe(1.0);
    expect(result.breakdown.minimumEnforced).toBe(true);
  });

  it('enforces minimum with extreme multiplicative discounts', () => {
    const result = calculateOffer(
      100,
      1.0,
      [
        { id: 'test1', label: 'Test 1', percent: 99 },
        { id: 'test2', label: 'Test 2', percent: 99 },
      ],
      1.0
    );
    // 100 * 0.01 * 0.01 = 0.01 → clamped to $1.00
    expect(result.finalPrice).toBe(1.0);
    expect(result.breakdown.minimumEnforced).toBe(true);
  });

  it('does not enforce minimum when price is above $1.00', () => {
    const result = calculateOffer(100, 1.0, [{ id: 'test', label: 'Test', percent: 10 }], 1.0);
    expect(result.finalPrice).toBe(90.0);
    expect(result.breakdown.minimumEnforced).toBe(false);
  });

  it('enforces minimum with multiple 99% discounts', () => {
    const result = calculateOffer(
      1000,
      1.0,
      [
        { id: 'test1', label: 'Test 1', percent: 99 },
        { id: 'test2', label: 'Test 2', percent: 99 },
        { id: 'test3', label: 'Test 3', percent: 99 },
      ],
      1.0
    );
    // 1000 * 0.01 * 0.01 * 0.01 = 0.001 → clamped to $1.00
    expect(result.finalPrice).toBe(1.0);
    expect(result.breakdown.minimumEnforced).toBe(true);
  });
});

// ============================================================================
// TEST SUITE 2: ORDER INDEPENDENCE
// ============================================================================

describe('Order Independence', () => {
  it('same result regardless of defect order (2 defects)', () => {
    const defects1 = [TEST_CONFIG.defects.motherboard, TEST_CONFIG.defects.screen];
    const defects2 = [TEST_CONFIG.defects.screen, TEST_CONFIG.defects.motherboard];

    const result1 = calculateOffer(TEST_CONFIG.basePrice, 1.0, defects1, 1.0);
    const result2 = calculateOffer(TEST_CONFIG.basePrice, 1.0, defects2, 1.0);

    expect(result1.finalPrice).toBe(result2.finalPrice);
  });

  it('same result regardless of defect order (5 defects)', () => {
    const defects1 = [
      TEST_CONFIG.defects.motherboard,
      TEST_CONFIG.defects.screen,
      TEST_CONFIG.defects.hdd,
      TEST_CONFIG.defects.keyboard,
      TEST_CONFIG.defects.cpu,
    ];

    const defects2 = [...defects1].reverse();
    const defects3 = [
      TEST_CONFIG.defects.hdd,
      TEST_CONFIG.defects.motherboard,
      TEST_CONFIG.defects.cpu,
      TEST_CONFIG.defects.screen,
      TEST_CONFIG.defects.keyboard,
    ];

    const result1 = calculateOffer(TEST_CONFIG.basePrice, 1.0, defects1, 1.0);
    const result2 = calculateOffer(TEST_CONFIG.basePrice, 1.0, defects2, 1.0);
    const result3 = calculateOffer(TEST_CONFIG.basePrice, 1.0, defects3, 1.0);

    expect(result1.finalPrice).toBe(result2.finalPrice);
    expect(result1.finalPrice).toBe(result3.finalPrice);
  });

  it('same result with all defects in different orders', () => {
    const allDefects = Object.values(TEST_CONFIG.defects);
    const reversedDefects = [...allDefects].reverse();

    const result1 = calculateOffer(TEST_CONFIG.basePrice, 1.0, allDefects, 1.0);
    const result2 = calculateOffer(TEST_CONFIG.basePrice, 1.0, reversedDefects, 1.0);

    expect(result1.finalPrice).toBe(result2.finalPrice);
  });
});

// ============================================================================
// TEST SUITE 3: CMS VALIDATION & EDGE CASES
// ============================================================================

describe('CMS Validation & Edge Cases', () => {
  it('returns $1.00 for base price = 0', () => {
    const result = calculateOffer(0, 1.0, [], 1.0);
    expect(result.finalPrice).toBe(1.0);
  });

  it('returns $1.00 for negative base price', () => {
    const result = calculateOffer(-50, 1.0, [], 1.0);
    expect(result.finalPrice).toBe(1.0);
  });

  it('returns $1.00 for NaN base price', () => {
    const result = calculateOffer(NaN, 1.0, [], 1.0);
    expect(result.finalPrice).toBe(1.0);
  });

  it('handles string number base price', () => {
    const result = calculateOffer(230 as any, 1.0, [], 1.0);
    expect(result.finalPrice).toBe(230.0);
  });

  it('handles empty defects array', () => {
    const result = calculateOffer(TEST_CONFIG.basePrice, 1.0, [], 1.0);
    expect(result.finalPrice).toBe(TEST_CONFIG.basePrice);
  });

  it('handles invalid condition multiplier (fallback to 1.0)', () => {
    const result = calculateOffer(100, NaN, [], 1.0);
    expect(result.finalPrice).toBe(100.0);
  });
});

// ============================================================================
// TEST SUITE 4: DECIMAL PRECISION
// ============================================================================

describe('Decimal Precision', () => {
  it('preserves decimal base price', () => {
    const result = calculateOffer(230.99, 1.0, [], 1.0);
    expect(result.finalPrice).toBe(230.99);
  });

  it('rounds result to 2 decimal places', () => {
    const result = calculateOffer(100, 1.0, [{ id: 'test', label: 'Test', percent: 33.33 }], 1.0);
    // 100 * (1 - 0.3333) = 66.67
    assertClose(result.finalPrice, 66.67, 0.01);
  });

  it('handles floating point precision correctly', () => {
    const result = calculateOffer(230.99, 1.0, [TEST_CONFIG.defects.hdd], 1.0);
    // 230.99 * 0.85 = 196.3415 → 196.34
    assertClose(result.finalPrice, 196.34, 0.01);
  });

  it('returns exact 1.00 (not 0.99 or 1.01)', () => {
    const result = calculateOffer(
      5,
      1.0,
      [
        { id: 'test1', label: 'Test 1', percent: 90 },
        { id: 'test2', label: 'Test 2', percent: 50 },
      ],
      1.0
    );
    expect(result.finalPrice).toBe(1.0);
  });
});

// ============================================================================
// TEST SUITE 5: MULTIPLICATIVE CASCADING LOGIC
// ============================================================================

describe('Multiplicative Cascading', () => {
  it('single defect applies correctly', () => {
    const result = calculateOffer(100, 1.0, [{ id: 'test', label: 'Test', percent: 20 }], 1.0);
    expect(result.finalPrice).toBe(80.0);
  });

  it('two defects cascade multiplicatively', () => {
    const result = calculateOffer(
      100,
      1.0,
      [
        { id: 'test1', label: 'Test 1', percent: 20 },
        { id: 'test2', label: 'Test 2', percent: 30 },
      ],
      1.0
    );
    // Sorted: 30%, 20%
    // 100 * 0.7 * 0.8 = 56
    expect(result.finalPrice).toBe(56.0);
  });

  it('three defects cascade correctly', () => {
    const result = calculateOffer(
      230,
      1.0,
      [
        TEST_CONFIG.defects.motherboard, // 60%
        TEST_CONFIG.defects.screen, // 45%
        TEST_CONFIG.defects.hdd, // 15%
      ],
      1.0
    );
    // Sorted: 60%, 45%, 15%
    // 230 * 0.4 * 0.55 * 0.85 = 43.01
    assertClose(result.finalPrice, 43.01, 0.01);
  });

  it('most severe discount applied first', () => {
    const result = calculateOffer(
      100,
      1.0,
      [
        { id: 'test1', label: 'Test 1', percent: 10 },
        { id: 'test2', label: 'Test 2', percent: 50 },
      ],
      1.0
    );
    // Should apply 50% first: 100 * 0.5 = 50
    // Then 10%: 50 * 0.9 = 45
    expect(result.finalPrice).toBe(45.0);
  });
});

// ============================================================================
// TEST SUITE 6: CONDITION MULTIPLIER
// ============================================================================

describe('Condition Multiplier', () => {
  it('applies condition multiplier correctly (0.85)', () => {
    const result = calculateOffer(100, 0.85, [], 1.0);
    expect(result.finalPrice).toBe(85.0);
    expect(result.breakdown.priceAfterCondition).toBe(85.0);
  });

  it('applies condition multiplier with defects', () => {
    const result = calculateOffer(100, 0.85, [{ id: 'test', label: 'Test', percent: 20 }], 1.0);
    // 100 * 0.85 = 85
    // 85 * 0.8 = 68
    expect(result.finalPrice).toBe(68.0);
  });

  it('applies premium condition multiplier (1.2)', () => {
    const result = calculateOffer(100, 1.2, [], 1.0);
    expect(result.finalPrice).toBe(120.0);
  });

  it('condition multiplier + defects + minimum clamp', () => {
    const result = calculateOffer(
      10,
      0.5,
      [
        { id: 'test1', label: 'Test 1', percent: 90 },
        { id: 'test2', label: 'Test 2', percent: 90 },
      ],
      1.0
    );
    // 10 * 0.5 = 5
    // 5 * 0.1 * 0.1 = 0.05 → clamped to $1.00
    expect(result.finalPrice).toBe(1.0);
    expect(result.breakdown.minimumEnforced).toBe(true);
  });
});

// ============================================================================
// TEST SUITE 7: REAL WORLD SCENARIOS
// ============================================================================

describe('Real World Scenarios', () => {
  it('light damage (screen only)', () => {
    const result = calculateOffer(230, 1.0, [TEST_CONFIG.defects.screen], 1.0);
    // 230 * 0.55 = 126.50
    assertClose(result.finalPrice, 126.5, 0.01);
  });

  it('moderate damage (screen + battery)', () => {
    const result = calculateOffer(
      230,
      1.0,
      [TEST_CONFIG.defects.screen, TEST_CONFIG.defects.battery],
      1.0
    );
    // 230 * 0.55 * 0.85 = 107.525 → 107.53
    assertClose(result.finalPrice, 107.53, 0.01);
  });

  it('heavy damage (motherboard + screen)', () => {
    const result = calculateOffer(
      230,
      1.0,
      [TEST_CONFIG.defects.motherboard, TEST_CONFIG.defects.screen],
      1.0
    );
    // 230 * 0.4 * 0.55 = 50.6
    assertClose(result.finalPrice, 50.6, 0.01);
  });

  it('locked device (BIOS + motherboard)', () => {
    const result = calculateOffer(
      230,
      1.0,
      [TEST_CONFIG.defects.bios, TEST_CONFIG.defects.motherboard],
      1.0
    );
    // 230 * 0.3 * 0.4 = 27.6
    assertClose(result.finalPrice, 27.6, 0.01);
  });

  it('nearly complete damage (9 defects)', () => {
    const result = calculateOffer(
      230,
      1.0,
      [
        TEST_CONFIG.defects.bios,
        TEST_CONFIG.defects.motherboard,
        TEST_CONFIG.defects.screen,
        TEST_CONFIG.defects.graphics,
        TEST_CONFIG.defects.cpu,
        TEST_CONFIG.defects.housing,
        TEST_CONFIG.defects.overheating,
        TEST_CONFIG.defects.keyboard,
        TEST_CONFIG.defects.hdd,
      ],
      1.0
    );
    expect(result.finalPrice).toBeGreaterThanOrEqual(1.0);
    expect(result.finalPrice).toBeLessThan(10.0);
  });

  it('complete destruction (all 13 defects)', () => {
    const allDefects = Object.values(TEST_CONFIG.defects);
    const result = calculateOffer(230, 1.0, allDefects, 1.0);
    assertClose(result.finalPrice, 1.02, 0.01);
    expect(result.finalPrice).toBeGreaterThanOrEqual(1.0);
    expect(result.finalPrice).toBeLessThan(2.0);
  });

  it('high base price with minimal damage', () => {
    const result = calculateOffer(5000, 1.0, [TEST_CONFIG.defects.hdd], 1.0);
    // 5000 * 0.85 = 4250
    expect(result.finalPrice).toBe(4250.0);
  });

  it('low base price with minimal damage', () => {
    const result = calculateOffer(10, 1.0, [TEST_CONFIG.defects.hdd], 1.0);
    // 10 * 0.85 = 8.5
    expect(result.finalPrice).toBe(8.5);
  });

  it('edge case - base price exactly $1.00', () => {
    const result = calculateOffer(1, 1.0, [], 1.0);
    expect(result.finalPrice).toBe(1.0);
  });

  it('edge case - $1.01 with tiny discount', () => {
    const result = calculateOffer(1.01, 1.0, [{ id: 'test', label: 'Test', percent: 1 }], 1.0);
    // 1.01 * 0.99 = 0.9999 → 1.00 (clamped)
    expect(result.finalPrice).toBe(1.0);
  });
});

// ============================================================================
// TEST SUITE 8: EFFECTIVE DISCOUNT CALCULATION
// ============================================================================

describe('Effective Discount Calculation', () => {
  it('calculates effective discount for single defect', () => {
    const defects = [{ id: 'test', label: 'Test', percent: 50 }] as DefectAdjustment[];
    const effectiveDiscount = calculateEffectiveDiscount(defects);
    expect(effectiveDiscount).toBe(50);
  });

  it('calculates effective discount for two 50% defects', () => {
    const defects = [
      { id: 'test1', label: 'Test 1', percent: 50 },
      { id: 'test2', label: 'Test 2', percent: 50 },
    ] as DefectAdjustment[];
    const effectiveDiscount = calculateEffectiveDiscount(defects);
    // 1 * 0.5 * 0.5 = 0.25 → 75% off
    expect(effectiveDiscount).toBe(75);
  });

  it('calculates effective discount for multiple defects', () => {
    const defects = [
      { id: 'test1', label: 'Test 1', percent: 60 },
      { id: 'test2', label: 'Test 2', percent: 45 },
    ] as DefectAdjustment[];
    const effectiveDiscount = calculateEffectiveDiscount(defects);
    // 1 * 0.4 * 0.55 = 0.22 → 78% off
    expect(effectiveDiscount).toBe(78);
  });
});
