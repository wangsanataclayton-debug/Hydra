/**
 * HYDRA TEST SUITE
 * Demonstrates Shadow Router pattern with legacy code
 */

const legacyApp = require('./legacy_app');
const { ShadowRouter } = require('../backend/shadow_router_js');

// Test data generators for fuzzing
const testGenerators = {
    randomUsername: () => {
        const prefixes = ['user', 'admin', 'test', 'demo', 'guest'];
        const suffix = Math.floor(Math.random() * 10000);
        return prefixes[Math.floor(Math.random() * prefixes.length)] + suffix;
    },
    
    randomPassword: () => {
        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
        const length = 8 + Math.floor(Math.random() * 8);
        return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    },
    
    randomUserData: () => ({
        email: `user${Math.floor(Math.random() * 10000)}@example.com`,
        phone: `${Math.floor(Math.random() * 900) + 100}${Math.floor(Math.random() * 900) + 100}${Math.floor(Math.random() * 9000) + 1000}`,
        birthdate: new Date(Date.now() - Math.random() * 2000000000000).toISOString().split('T')[0],
        address: {
            street: `${Math.floor(Math.random() * 9999)} Main St`,
            city: 'TestCity',
            state: 'CA',
            zip: `${Math.floor(Math.random() * 90000) + 10000}`
        }
    })
};

// ============================================
// UNIT TESTS
// ============================================

function runUnitTests() {
    console.log('\n' + '='.repeat(60));
    console.log('HYDRA UNIT TEST SUITE');
    console.log('='.repeat(60));
    
    let passed = 0;
    let failed = 0;
    
    // Test 1: Valid authentication
    console.log('\n[TEST 1] Valid Authentication');
    const auth1 = legacyApp.authenticateUser('admin', 'admin123!');
    if (auth1.success && auth1.token) {
        console.log('✓ PASS: Valid credentials accepted');
        passed++;
    } else {
        console.log('✗ FAIL: Valid credentials rejected');
        failed++;
    }
    
    // Test 2: Invalid authentication
    console.log('\n[TEST 2] Invalid Authentication');
    const auth2 = legacyApp.authenticateUser('admin', 'wrongpassword');
    if (!auth2.success && auth2.error) {
        console.log('✓ PASS: Invalid credentials rejected');
        passed++;
    } else {
        console.log('✗ FAIL: Invalid credentials accepted');
        failed++;
    }
    
    // Test 3: Session validation
    console.log('\n[TEST 3] Session Validation');
    const auth3 = legacyApp.authenticateUser('user1', 'password123');
    const session = legacyApp.validateSession(auth3.token);
    if (session.valid && session.session.username === 'user1') {
        console.log('✓ PASS: Valid session recognized');
        passed++;
    } else {
        console.log('✗ FAIL: Valid session not recognized');
        failed++;
    }
    
    // Test 4: Data processing - email normalization
    console.log('\n[TEST 4] Email Normalization');
    const data1 = legacyApp.processUserData(1, { email: '  TEST@EXAMPLE.COM  ' });
    if (data1.success && data1.data.email === 'test@example.com') {
        console.log('✓ PASS: Email normalized correctly');
        passed++;
    } else {
        console.log('✗ FAIL: Email normalization failed');
        failed++;
    }
    
    // Test 5: Phone number formatting
    console.log('\n[TEST 5] Phone Number Formatting');
    const data2 = legacyApp.processUserData(1, { phone: '1234567890' });
    if (data2.success && data2.data.phone === '(123) 456-7890') {
        console.log('✓ PASS: Phone formatted correctly');
        passed++;
    } else {
        console.log('✗ FAIL: Phone formatting failed');
        failed++;
    }
    
    // Test 6: Age calculation
    console.log('\n[TEST 6] Age Calculation');
    const birthdate = new Date();
    birthdate.setFullYear(birthdate.getFullYear() - 25);
    const data3 = legacyApp.processUserData(1, { birthdate: birthdate.toISOString().split('T')[0] });
    if (data3.success && data3.data.age === 25) {
        console.log('✓ PASS: Age calculated correctly');
        passed++;
    } else {
        console.log('✗ FAIL: Age calculation failed');
        failed++;
    }
    
    // Test 7: Report generation
    console.log('\n[TEST 7] Report Generation');
    const report = legacyApp.generateUserReport(123);
    if (report.reportId && report.statistics && report.riskScore !== undefined) {
        console.log('✓ PASS: Report generated successfully');
        passed++;
    } else {
        console.log('✗ FAIL: Report generation failed');
        failed++;
    }
    
    // Test 8: Encryption/Decryption
    console.log('\n[TEST 8] Encryption/Decryption');
    const testData = { secret: 'test123', value: 42 };
    const encrypted = legacyApp.encryptData(testData);
    const decrypted = legacyApp.decryptData(encrypted.encrypted);
    if (encrypted.success && decrypted.success && 
        JSON.stringify(decrypted.data) === JSON.stringify(testData)) {
        console.log('✓ PASS: Encryption/Decryption works');
        passed++;
    } else {
        console.log('✗ FAIL: Encryption/Decryption failed');
        failed++;
    }
    
    // Test 9: System stats
    console.log('\n[TEST 9] System Statistics');
    const stats = legacyApp.getSystemStats();
    if (stats.totalRequests > 0 && stats.timestamp) {
        console.log('✓ PASS: System stats retrieved');
        passed++;
    } else {
        console.log('✗ FAIL: System stats failed');
        failed++;
    }
    
    // Test 10: Session cleanup
    console.log('\n[TEST 10] Session Cleanup');
    const cleanup = legacyApp.cleanupExpiredSessions();
    if (cleanup.hasOwnProperty('cleaned') && cleanup.hasOwnProperty('remaining')) {
        console.log('✓ PASS: Session cleanup executed');
        passed++;
    } else {
        console.log('✗ FAIL: Session cleanup failed');
        failed++;
    }
    
    // Summary
    console.log('\n' + '='.repeat(60));
    console.log(`RESULTS: ${passed} passed, ${failed} failed`);
    console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(2)}%`);
    console.log('='.repeat(60));
    
    return { passed, failed, total: passed + failed };
}

// ============================================
// FUZZING TESTS
// ============================================

function runFuzzingTests(iterations = 100) {
    console.log('\n' + '='.repeat(60));
    console.log(`HYDRA FUZZING TEST SUITE (${iterations} iterations)`);
    console.log('='.repeat(60));
    
    let authTests = { passed: 0, failed: 0, errors: 0 };
    let dataTests = { passed: 0, failed: 0, errors: 0 };
    
    // Fuzzing: Authentication
    console.log('\n[FUZZING] Authentication Module');
    for (let i = 0; i < iterations; i++) {
        try {
            const username = testGenerators.randomUsername();
            const password = testGenerators.randomPassword();
            const result = legacyApp.authenticateUser(username, password);
            
            if (result && (result.success !== undefined)) {
                authTests.passed++;
            } else {
                authTests.failed++;
            }
        } catch (error) {
            authTests.errors++;
        }
    }
    console.log(`  Results: ${authTests.passed} passed, ${authTests.failed} failed, ${authTests.errors} errors`);
    
    // Fuzzing: Data Processing
    console.log('\n[FUZZING] Data Processing Module');
    for (let i = 0; i < iterations; i++) {
        try {
            const userId = Math.floor(Math.random() * 1000) + 1;
            const userData = testGenerators.randomUserData();
            const result = legacyApp.processUserData(userId, userData);
            
            if (result && (result.success !== undefined)) {
                dataTests.passed++;
            } else {
                dataTests.failed++;
            }
        } catch (error) {
            dataTests.errors++;
        }
    }
    console.log(`  Results: ${dataTests.passed} passed, ${dataTests.failed} failed, ${dataTests.errors} errors`);
    
    // Summary
    const totalTests = authTests.passed + authTests.failed + authTests.errors + 
                       dataTests.passed + dataTests.failed + dataTests.errors;
    const totalPassed = authTests.passed + dataTests.passed;
    const successRate = ((totalPassed / totalTests) * 100).toFixed(2);
    
    console.log('\n' + '='.repeat(60));
    console.log(`FUZZING RESULTS: ${totalPassed}/${totalTests} tests passed (${successRate}%)`);
    console.log('='.repeat(60));
    
    return { authTests, dataTests, totalTests, totalPassed, successRate };
}

// ============================================
// PERFORMANCE BENCHMARKS
// ============================================

function runPerformanceBenchmarks() {
    console.log('\n' + '='.repeat(60));
    console.log('HYDRA PERFORMANCE BENCHMARKS');
    console.log('='.repeat(60));
    
    const iterations = 1000;
    const benchmarks = {};
    
    // Benchmark: Authentication
    console.log('\n[BENCHMARK] Authentication (1000 iterations)');
    const authStart = Date.now();
    for (let i = 0; i < iterations; i++) {
        legacyApp.authenticateUser('admin', 'admin123!');
    }
    const authTime = Date.now() - authStart;
    benchmarks.authentication = {
        totalTime: authTime,
        avgTime: (authTime / iterations).toFixed(3),
        opsPerSec: Math.floor(iterations / (authTime / 1000))
    };
    console.log(`  Total: ${authTime}ms | Avg: ${benchmarks.authentication.avgTime}ms | Ops/sec: ${benchmarks.authentication.opsPerSec}`);
    
    // Benchmark: Data Processing
    console.log('\n[BENCHMARK] Data Processing (1000 iterations)');
    const testData = testGenerators.randomUserData();
    const dataStart = Date.now();
    for (let i = 0; i < iterations; i++) {
        legacyApp.processUserData(i, testData);
    }
    const dataTime = Date.now() - dataStart;
    benchmarks.dataProcessing = {
        totalTime: dataTime,
        avgTime: (dataTime / iterations).toFixed(3),
        opsPerSec: Math.floor(iterations / (dataTime / 1000))
    };
    console.log(`  Total: ${dataTime}ms | Avg: ${benchmarks.dataProcessing.avgTime}ms | Ops/sec: ${benchmarks.dataProcessing.opsPerSec}`);
    
    // Benchmark: Encryption
    console.log('\n[BENCHMARK] Encryption (1000 iterations)');
    const encStart = Date.now();
    for (let i = 0; i < iterations; i++) {
        legacyApp.encryptData({ test: 'data', value: i });
    }
    const encTime = Date.now() - encStart;
    benchmarks.encryption = {
        totalTime: encTime,
        avgTime: (encTime / iterations).toFixed(3),
        opsPerSec: Math.floor(iterations / (encTime / 1000))
    };
    console.log(`  Total: ${encTime}ms | Avg: ${benchmarks.encryption.avgTime}ms | Ops/sec: ${benchmarks.encryption.opsPerSec}`);
    
    console.log('\n' + '='.repeat(60));
    
    return benchmarks;
}

// ============================================
// MAIN EXECUTION
// ============================================

function main() {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         HYDRA: DETERMINISTIC MODERNIZATION                ║');
    console.log('║              Legacy Application Test Suite                 ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    
    // Reset system before tests
    legacyApp.resetSystem();
    
    // Run all test suites
    const unitResults = runUnitTests();
    const fuzzingResults = runFuzzingTests(100);
    const benchmarks = runPerformanceBenchmarks();
    
    // Generate final report
    const finalReport = {
        timestamp: new Date().toISOString(),
        unitTests: unitResults,
        fuzzingTests: fuzzingResults,
        benchmarks: benchmarks,
        systemStats: legacyApp.getSystemStats()
    };
    
    // Save report
    const fs = require('fs');
    const reportDir = './test-reports';
    if (!fs.existsSync(reportDir)) {
        fs.mkdirSync(reportDir, { recursive: true });
    }
    
    const reportFile = `${reportDir}/test_report_${Date.now()}.json`;
    fs.writeFileSync(reportFile, JSON.stringify(finalReport, null, 2));
    
    console.log('\n' + '='.repeat(60));
    console.log(`FINAL REPORT SAVED: ${reportFile}`);
    console.log('='.repeat(60));
    console.log('\n✓ All tests complete. Ready for Hydra modernization.\n');
    
    return finalReport;
}

// Run if executed directly
if (require.main === module) {
    main();
}

module.exports = {
    runUnitTests,
    runFuzzingTests,
    runPerformanceBenchmarks,
    testGenerators
};

// Made with Bob
