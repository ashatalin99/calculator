/**
 * Unit Tests for Calculator Price Calculation
 * Tests all Phase 1 critical fixes
 */

// Test configuration
const TEST_CONFIG = {
    basePrice: 230.00,
    defects: {
        motherboard: { id: 'check1', percent: 60 },
        screen: { id: 'check2', percent: 45 },
        hdd: { id: 'check3', percent: 15 },
        adapter: { id: 'check5', percent: 15 },
        battery: { id: 'check6', percent: 15 },
        keyboard: { id: 'check7', percent: 20 },
        cpu: { id: 'check11', percent: 30 },
        ram: { id: 'check13', percent: 15 },
        housing: { id: 'check16', percent: 30 },
        graphics: { id: 'check20', percent: 45 },
        optical: { id: 'check4', percent: 15 },
        overheating: { id: 'check9', percent: 30 },
        bios: { id: 'check12', percent: 70 }
    }
};

// Test statistics
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

/**
 * Simple test helper
 */
function test(name, fn) {
    totalTests++;
    try {
        fn();
        passedTests++;
        console.log(`%c✓ ${name}`, 'color: green');
        return true;
    } catch (err) {
        failedTests++;
        console.error(`%c✗ ${name}`, 'color: red; font-weight: bold');
        console.error(`  ${err.message}`);
        if (err.expected !== undefined) {
            console.error(`  Expected: ${err.expected}`);
            console.error(`  Received: ${err.received}`);
        }
        return false;
    }
}

/**
 * Assertion helpers
 */
function assert(condition, message) {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
}

function assertEqual(actual, expected, message) {
    if (actual !== expected) {
        const err = new Error(message || `Expected ${expected}, got ${actual}`);
        err.expected = expected;
        err.received = actual;
        throw err;
    }
}

function assertClose(actual, expected, tolerance = 0.01, message) {
    if (Math.abs(actual - expected) > tolerance) {
        const err = new Error(message || `Expected ${expected} ± ${tolerance}, got ${actual}`);
        err.expected = `${expected} ± ${tolerance}`;
        err.received = actual;
        throw err;
    }
}

/**
 * Test Suite Runner
 */
function runAllTests() {
    console.log('%c====================================', 'color: blue; font-weight: bold');
    console.log('%cCalculator Unit Tests - Phase 1 Fixes', 'color: blue; font-weight: bold');
    console.log('%c====================================\n', 'color: blue; font-weight: bold');

    // Test Category 1: Minimum Price Enforcement
    console.log('%c\n[1] MINIMUM PRICE ENFORCEMENT', 'color: cyan; font-weight: bold');
    testMinimumPriceEnforcement();

    // Test Category 2: Order Independence
    console.log('%c\n[2] ORDER INDEPENDENCE', 'color: cyan; font-weight: bold');
    testOrderIndependence();

    // Test Category 3: CMS Validation
    console.log('%c\n[3] CMS VALIDATION & EDGE CASES', 'color: cyan; font-weight: bold');
    testCMSValidation();

    // Test Category 4: Decimal Precision
    console.log('%c\n[4] DECIMAL PRECISION', 'color: cyan; font-weight: bold');
    testDecimalPrecision();

    // Test Category 5: Multiplicative Cascading Logic
    console.log('%c\n[5] MULTIPLICATIVE CASCADING', 'color: cyan; font-weight: bold');
    testMultiplicativeCascading();

    // Test Category 6: Real World Scenarios
    console.log('%c\n[6] REAL WORLD SCENARIOS', 'color: cyan; font-weight: bold');
    testRealWorldScenarios();

    // Test Summary
    printTestSummary();
}

/**
 * Test Category 1: Minimum Price Enforcement
 *
 * NOTE: With multiplicative cascading, discounts don't simply add up.
 * Example: Two 80% discounts = 96% total (not 160%)
 *   $100 * 0.20 * 0.20 = $4.00
 *
 * This means even all 13 real defects (~405% additive total) only result in ~$1.02,
 * not below $1.00. This is actually more realistic business logic.
 */
function testMinimumPriceEnforcement() {
    test('Enforces minimum price of $1.00 with single extreme discount', () => {
        const result = calculateFinalPrice(10, [{ id: 'test', percent: 95 }]);
        assertEqual(result, 1.00, 'Should enforce $1.00 minimum');
    });

    test('Enforces minimum price when all defects selected', () => {
        const allDefects = Object.values(TEST_CONFIG.defects);
        const result = calculateFinalPrice(TEST_CONFIG.basePrice, allDefects);
        // With multiplicative cascading, all 13 defects = ~$1.02
        // This is correct behavior (doesn't hit $1.00 minimum)
        assertClose(result, 1.02, 0.01, 'All defects should result in very low price');
        assert(result >= 1.00, 'Should still enforce minimum if below $1.00');
    });

    test('Enforces minimum with 100% discount', () => {
        const result = calculateFinalPrice(100, [{ id: 'test', percent: 100 }]);
        assertEqual(result, 1.00, '100% discount should clamp to $1.00');
    });

    test('Enforces minimum with >100% total discount (additive)', () => {
        // NOTE: With multiplicative cascading, two 80% discounts = 96% total (not 160%)
        // 100 * 0.2 * 0.2 = 4.00 (doesn't hit minimum)
        // To actually test minimum enforcement with multiplicative, need extreme discounts
        const result = calculateFinalPrice(100, [
            { id: 'test1', percent: 99 },
            { id: 'test2', percent: 99 }
        ]);
        // 100 * 0.01 * 0.01 = 0.01 → clamped to $1.00
        assertEqual(result, 1.00, 'Extreme multiplicative discounts should clamp to $1.00');
    });

    test('Does not enforce minimum when price is above $1.00', () => {
        const result = calculateFinalPrice(100, [{ id: 'test', percent: 10 }]);
        assertEqual(result, 90.00, 'Should not enforce minimum if price > $1.00');
    });

    test('Enforces minimum with extreme multiplicative discounts', () => {
        // Multiple 99% discounts should definitely hit minimum
        const result = calculateFinalPrice(1000, [
            { id: 'test1', percent: 99 },
            { id: 'test2', percent: 99 },
            { id: 'test3', percent: 99 }
        ]);
        // 1000 * 0.01 * 0.01 * 0.01 = 0.001 → clamped to $1.00
        assertEqual(result, 1.00, 'Extreme discounts should enforce minimum');
    });
}

/**
 * Test Category 2: Order Independence
 */
function testOrderIndependence() {
    test('Same result regardless of defect order (2 defects)', () => {
        const defects1 = [TEST_CONFIG.defects.motherboard, TEST_CONFIG.defects.screen];
        const defects2 = [TEST_CONFIG.defects.screen, TEST_CONFIG.defects.motherboard];

        const result1 = calculateFinalPrice(TEST_CONFIG.basePrice, defects1);
        const result2 = calculateFinalPrice(TEST_CONFIG.basePrice, defects2);

        assertEqual(result1, result2, 'Order should not affect result');
    });

    test('Same result regardless of defect order (5 defects)', () => {
        const defects1 = [
            TEST_CONFIG.defects.motherboard,
            TEST_CONFIG.defects.screen,
            TEST_CONFIG.defects.hdd,
            TEST_CONFIG.defects.keyboard,
            TEST_CONFIG.defects.cpu
        ];

        // Reverse order
        const defects2 = [...defects1].reverse();

        // Random order
        const defects3 = [
            TEST_CONFIG.defects.hdd,
            TEST_CONFIG.defects.motherboard,
            TEST_CONFIG.defects.cpu,
            TEST_CONFIG.defects.screen,
            TEST_CONFIG.defects.keyboard
        ];

        const result1 = calculateFinalPrice(TEST_CONFIG.basePrice, defects1);
        const result2 = calculateFinalPrice(TEST_CONFIG.basePrice, defects2);
        const result3 = calculateFinalPrice(TEST_CONFIG.basePrice, defects3);

        assertEqual(result1, result2, 'Reversed order should match');
        assertEqual(result1, result3, 'Random order should match');
    });

    test('Same result with all defects in different orders', () => {
        const allDefects = Object.values(TEST_CONFIG.defects);
        const reversedDefects = [...allDefects].reverse();

        const result1 = calculateFinalPrice(TEST_CONFIG.basePrice, allDefects);
        const result2 = calculateFinalPrice(TEST_CONFIG.basePrice, reversedDefects);

        assertEqual(result1, result2, 'All defects should give same result regardless of order');
    });
}

/**
 * Test Category 3: CMS Validation & Edge Cases
 */
function testCMSValidation() {
    test('Returns $1.00 for base price = 0', () => {
        const result = calculateFinalPrice(0, []);
        assertEqual(result, 1.00, 'Zero base price should return $1.00');
    });

    test('Returns $1.00 for negative base price', () => {
        const result = calculateFinalPrice(-50, []);
        assertEqual(result, 1.00, 'Negative base price should return $1.00');
    });

    test('Returns $1.00 for NaN base price', () => {
        const result = calculateFinalPrice(NaN, []);
        assertEqual(result, 1.00, 'NaN base price should return $1.00');
    });

    test('Returns $1.00 for undefined base price', () => {
        const result = calculateFinalPrice(undefined, []);
        assertEqual(result, 1.00, 'Undefined base price should return $1.00');
    });

    test('Returns $1.00 for null base price', () => {
        const result = calculateFinalPrice(null, []);
        assertEqual(result, 1.00, 'Null base price should return $1.00');
    });

    test('Returns $1.00 for empty string base price', () => {
        const result = calculateFinalPrice('', []);
        assertEqual(result, 1.00, 'Empty string base price should return $1.00');
    });

    test('Handles string number base price', () => {
        const result = calculateFinalPrice('230', []);
        assertEqual(result, 230.00, 'String number should be parsed correctly');
    });

    test('Handles empty defects array', () => {
        const result = calculateFinalPrice(TEST_CONFIG.basePrice, []);
        assertEqual(result, TEST_CONFIG.basePrice, 'No defects should return base price');
    });
}

/**
 * Test Category 4: Decimal Precision
 */
function testDecimalPrecision() {
    test('Preserves decimal base price', () => {
        const result = calculateFinalPrice(230.99, []);
        assertEqual(result, 230.99, 'Should preserve decimal base price');
    });

    test('Rounds result to 2 decimal places', () => {
        const result = calculateFinalPrice(100, [{ id: 'test', percent: 33.33 }]);
        // 100 * (1 - 0.3333) = 66.67
        assertClose(result, 66.67, 0.01, 'Should round to 2 decimals');

        const decimals = result.toString().split('.')[1];
        assert(!decimals || decimals.length <= 2, 'Should have max 2 decimal places');
    });

    test('Handles floating point precision correctly', () => {
        const result = calculateFinalPrice(230.99, [TEST_CONFIG.defects.hdd]);
        // 230.99 * 0.85 = 196.3415 → 196.34
        assertClose(result, 196.34, 0.01, 'Should handle floating point correctly');
    });

    test('Returns exact 1.00 (not 0.99 or 1.01)', () => {
        const result = calculateFinalPrice(5, [
            { id: 'test1', percent: 90 },
            { id: 'test2', percent: 50 }
        ]);
        assertEqual(result, 1.00, 'Minimum should be exactly 1.00');
    });
}

/**
 * Test Category 5: Multiplicative Cascading Logic
 */
function testMultiplicativeCascading() {
    test('Single defect applies correctly', () => {
        const result = calculateFinalPrice(100, [{ id: 'test', percent: 20 }]);
        assertEqual(result, 80.00, '20% discount on $100 should be $80');
    });

    test('Two defects cascade multiplicatively', () => {
        // $100 - 20% = $80
        // $80 - 30% = $56
        const result = calculateFinalPrice(100, [
            { id: 'test1', percent: 20 },
            { id: 'test2', percent: 30 }
        ]);
        // Sorted: 30%, 20%
        // 100 * 0.7 * 0.8 = 56
        assertEqual(result, 56.00, 'Should cascade 30% then 20%');
    });

    test('Three defects cascade correctly', () => {
        // Sorted: 60%, 45%, 15%
        // 230 * 0.4 * 0.55 * 0.85 = 43.01
        const result = calculateFinalPrice(230, [
            TEST_CONFIG.defects.motherboard,  // 60%
            TEST_CONFIG.defects.screen,       // 45%
            TEST_CONFIG.defects.hdd           // 15%
        ]);
        assertClose(result, 43.01, 0.01, 'Should cascade 60%, 45%, 15%');
    });

    test('Most severe discount applied first', () => {
        // Even if added in reverse, should sort by severity
        const result = calculateFinalPrice(100, [
            { id: 'test1', percent: 10 },  // Added first but applied last
            { id: 'test2', percent: 50 }   // Added last but applied first
        ]);
        // Should apply 50% first: 100 * 0.5 = 50
        // Then 10%: 50 * 0.9 = 45
        assertEqual(result, 45.00, 'Should apply highest discount first');
    });
}

/**
 * Test Category 6: Real World Scenarios
 */
function testRealWorldScenarios() {
    test('Scenario: Light damage (Screen only)', () => {
        const result = calculateFinalPrice(230, [TEST_CONFIG.defects.screen]);
        // 230 * 0.55 = 126.50
        assertClose(result, 126.50, 0.01, 'Screen defect should result in $126.50');
    });

    test('Scenario: Moderate damage (Screen + Battery)', () => {
        const result = calculateFinalPrice(230, [
            TEST_CONFIG.defects.screen,   // 45%
            TEST_CONFIG.defects.battery   // 15%
        ]);
        // 230 * 0.55 * 0.85 = 107.525 → 107.53
        assertClose(result, 107.53, 0.01);
    });

    test('Scenario: Heavy damage (Motherboard + Screen)', () => {
        const result = calculateFinalPrice(230, [
            TEST_CONFIG.defects.motherboard,  // 60%
            TEST_CONFIG.defects.screen        // 45%
        ]);
        // 230 * 0.4 * 0.55 = 50.6
        assertClose(result, 50.60, 0.01);
    });

    test('Scenario: Locked device (BIOS + Motherboard)', () => {
        const result = calculateFinalPrice(230, [
            TEST_CONFIG.defects.bios,         // 70%
            TEST_CONFIG.defects.motherboard   // 60%
        ]);
        // 230 * 0.3 * 0.4 = 27.6
        assertClose(result, 27.60, 0.01);
    });

    test('Scenario: Nearly complete damage (9 defects)', () => {
        const result = calculateFinalPrice(230, [
            TEST_CONFIG.defects.bios,
            TEST_CONFIG.defects.motherboard,
            TEST_CONFIG.defects.screen,
            TEST_CONFIG.defects.graphics,
            TEST_CONFIG.defects.cpu,
            TEST_CONFIG.defects.housing,
            TEST_CONFIG.defects.overheating,
            TEST_CONFIG.defects.keyboard,
            TEST_CONFIG.defects.hdd
        ]);
        // Should be very low but >= 1.00
        assert(result >= 1.00, 'Should enforce minimum');
        assert(result < 10.00, 'Should be very low with 9 defects');
    });

    test('Scenario: Complete destruction (all 13 defects)', () => {
        const allDefects = Object.values(TEST_CONFIG.defects);
        const result = calculateFinalPrice(230, allDefects);
        // With multiplicative cascading: 230 * (1-0.7) * (1-0.6) * ... = ~$1.02
        assertClose(result, 1.02, 0.01, 'All defects should result in ~$1.02');
        assert(result >= 1.00, 'Should still enforce $1.00 minimum');
        assert(result < 2.00, 'Should be very low with all defects');
    });

    test('Scenario: High base price with minimal damage', () => {
        const result = calculateFinalPrice(5000, [TEST_CONFIG.defects.hdd]);
        // 5000 * 0.85 = 4250
        assertEqual(result, 4250.00);
    });

    test('Scenario: Low base price with minimal damage', () => {
        const result = calculateFinalPrice(10, [TEST_CONFIG.defects.hdd]);
        // 10 * 0.85 = 8.5
        assertEqual(result, 8.50);
    });

    test('Scenario: Edge case - base price exactly $1.00', () => {
        const result = calculateFinalPrice(1, []);
        assertEqual(result, 1.00, 'Should preserve $1.00 base price');
    });

    test('Scenario: Edge case - $1.01 with tiny discount', () => {
        const result = calculateFinalPrice(1.01, [{ id: 'test', percent: 1 }]);
        // 1.01 * 0.99 = 0.9999 → 1.00 (clamped)
        assertEqual(result, 1.00, 'Should clamp to $1.00');
    });
}

/**
 * Print test summary
 */
function printTestSummary() {
    console.log('\n%c====================================', 'color: blue; font-weight: bold');
    console.log('%cTest Summary', 'color: blue; font-weight: bold');
    console.log('%c====================================', 'color: blue; font-weight: bold');
    console.log(`Total Tests: ${totalTests}`);
    console.log(`%cPassed: ${passedTests}`, 'color: green; font-weight: bold');

    if (failedTests > 0) {
        console.log(`%cFailed: ${failedTests}`, 'color: red; font-weight: bold');
        console.log(`\n%c⚠️  Some tests failed! Please review the errors above.`, 'color: orange; font-weight: bold');
    } else {
        console.log(`%c✓ All tests passed!`, 'color: green; font-weight: bold; font-size: 16px');
    }

    const percentage = Math.round((passedTests / totalTests) * 100);
    console.log(`\nSuccess Rate: ${percentage}%`);
    console.log('%c====================================\n', 'color: blue; font-weight: bold');

    return failedTests === 0;
}

// Auto-run tests when loaded
if (typeof calculateFinalPrice === 'function') {
    runAllTests();
} else {
    console.error('❌ calculateFinalPrice function not found. Make sure calculator.js is loaded first.');
}
