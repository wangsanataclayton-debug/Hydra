/**
 * Comprehensive Test Suite for Hydra Project
 * Verifies all components are working correctly
 */

const fs = require('fs');
const path = require('path');

console.log('\n' + '='.repeat(70));
console.log('HYDRA PROJECT - COMPREHENSIVE TEST SUITE');
console.log('='.repeat(70) + '\n');

let passedTests = 0;
let failedTests = 0;

function test(name, fn) {
    try {
        fn();
        console.log(`✓ ${name}`);
        passedTests++;
        return true;
    } catch (error) {
        console.log(`✗ ${name}`);
        console.log(`  Error: ${error.message}`);
        failedTests++;
        return false;
    }
}

// Test 1: Check file structure
test('Project structure exists', () => {
    const requiredDirs = [
        'backend',
        'frontend',
        'legacy-demo',
        'docs'
    ];
    
    requiredDirs.forEach(dir => {
        if (!fs.existsSync(dir)) {
            throw new Error(`Missing directory: ${dir}`);
        }
    });
});

// Test 2: Check backend files
test('Backend files exist', () => {
    const files = [
        'backend/shadow_router.py',
        'backend/shadow_router_js.js'
    ];
    
    files.forEach(file => {
        if (!fs.existsSync(file)) {
            throw new Error(`Missing file: ${file}`);
        }
    });
});

// Test 3: Check frontend files
test('Frontend files exist', () => {
    const files = [
        'frontend/package.json',
        'frontend/tsconfig.json',
        'frontend/next.config.js',
        'frontend/tailwind.config.js',
        'frontend/app/layout.tsx',
        'frontend/app/page.tsx',
        'frontend/app/globals.css'
    ];
    
    files.forEach(file => {
        if (!fs.existsSync(file)) {
            throw new Error(`Missing file: ${file}`);
        }
    });
});

// Test 4: Check legacy demo files
test('Legacy demo files exist', () => {
    const files = [
        'legacy-demo/legacy_app.js',
        'legacy-demo/demo_modernization.js',
        'legacy-demo/test_legacy.js',
        'legacy-demo/package.json'
    ];
    
    files.forEach(file => {
        if (!fs.existsSync(file)) {
            throw new Error(`Missing file: ${file}`);
        }
    });
});

// Test 5: Check documentation
test('Documentation files exist', () => {
    const files = [
        'README.md',
        'SETUP.md',
        'FIXES.md',
        'docs/HYDRA_MASTER_DIRECTIVE.md'
    ];
    
    files.forEach(file => {
        if (!fs.existsSync(file)) {
            throw new Error(`Missing file: ${file}`);
        }
    });
});

// Test 6: Load and test shadow router
test('Shadow Router loads correctly', () => {
    const { ShadowRouter, ModernizationOrchestrator } = require('./backend/shadow_router_js');
    
    if (typeof ShadowRouter !== 'function') {
        throw new Error('ShadowRouter is not a constructor');
    }
    
    if (typeof ModernizationOrchestrator !== 'function') {
        throw new Error('ModernizationOrchestrator is not a constructor');
    }
    
    const router = new ShadowRouter('test-logs');
    if (!router.hashOutput) {
        throw new Error('ShadowRouter missing hashOutput method');
    }
});

// Test 7: Load legacy app
test('Legacy app loads correctly', () => {
    const legacyApp = require('./legacy-demo/legacy_app');
    
    const requiredFunctions = [
        'authenticateUser',
        'validateSession',
        'processUserData',
        'generateUserReport',
        'encryptData',
        'decryptData',
        'getSystemStats',
        'cleanupExpiredSessions',
        'resetSystem'
    ];
    
    requiredFunctions.forEach(fn => {
        if (typeof legacyApp[fn] !== 'function') {
            throw new Error(`Missing function: ${fn}`);
        }
    });
});

// Test 8: Test authentication
test('Authentication works correctly', () => {
    const legacyApp = require('./legacy-demo/legacy_app');
    
    const result = legacyApp.authenticateUser('admin', 'admin123!');
    
    if (!result.success) {
        throw new Error('Authentication failed');
    }
    
    if (!result.token) {
        throw new Error('No token generated');
    }
    
    if (!result.user || result.user.username !== 'admin') {
        throw new Error('Invalid user data');
    }
});

// Test 9: Test data processing
test('Data processing works correctly', () => {
    const legacyApp = require('./legacy-demo/legacy_app');
    
    const result = legacyApp.processUserData(1, {
        email: 'test@example.com',
        phone: '1234567890'
    });
    
    if (!result.success) {
        throw new Error('Data processing failed');
    }
    
    if (!result.data || !result.data.email) {
        throw new Error('Invalid processed data');
    }
});

// Test 10: Test shadow router execution
test('Shadow Router executes parallel functions', () => {
    const { ShadowRouter } = require('./backend/shadow_router_js');
    const router = new ShadowRouter('test-logs');
    
    const legacyFunc = (x) => x * 2;
    const modernFunc = (x) => x * 2;
    
    const [result, report] = router.executeParallel(legacyFunc, modernFunc, 5);
    
    if (result !== 10) {
        throw new Error('Incorrect result');
    }
    
    if (report.parity_status !== 'MATCH') {
        throw new Error('Parity check failed');
    }
});

// Test 11: Test hash generation
test('Hash generation is deterministic', () => {
    const { ShadowRouter } = require('./backend/shadow_router_js');
    const router = new ShadowRouter('test-logs');
    
    const data = { test: 'value', number: 123 };
    const hash1 = router.hashOutput(data);
    const hash2 = router.hashOutput(data);
    
    if (hash1 !== hash2) {
        throw new Error('Hash generation is not deterministic');
    }
});

// Test 12: Test modernization orchestrator
test('Modernization Orchestrator initializes', () => {
    const { ModernizationOrchestrator } = require('./backend/shadow_router_js');
    const orchestrator = new ModernizationOrchestrator(40);
    
    if (orchestrator.bobcoinLimit !== 40) {
        throw new Error('Incorrect Bobcoin limit');
    }
    
    if (orchestrator.bobcoinUsage !== 0) {
        throw new Error('Bobcoin usage should start at 0');
    }
});

// Test 13: Check package.json validity
test('Frontend package.json is valid', () => {
    const packageJson = JSON.parse(fs.readFileSync('frontend/package.json', 'utf8'));
    
    if (!packageJson.dependencies) {
        throw new Error('No dependencies defined');
    }
    
    if (!packageJson.dependencies.next) {
        throw new Error('Next.js not in dependencies');
    }
    
    if (!packageJson.dependencies.react) {
        throw new Error('React not in dependencies');
    }
});

// Test 14: Check TypeScript config
test('TypeScript config is valid', () => {
    const tsconfig = JSON.parse(fs.readFileSync('frontend/tsconfig.json', 'utf8'));
    
    if (!tsconfig.compilerOptions) {
        throw new Error('No compiler options');
    }
    
    if (tsconfig.compilerOptions.jsx !== 'preserve') {
        throw new Error('JSX not configured correctly');
    }
});

// Test 15: Verify log directories can be created
test('Log directories can be created', () => {
    const testLogDir = 'test-shadow-logs';
    
    if (!fs.existsSync(testLogDir)) {
        fs.mkdirSync(testLogDir, { recursive: true });
    }
    
    if (!fs.existsSync(testLogDir)) {
        throw new Error('Could not create log directory');
    }
    
    // Cleanup
    fs.rmdirSync(testLogDir);
});

// Print results
console.log('\n' + '='.repeat(70));
console.log('TEST RESULTS');
console.log('='.repeat(70));
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);
console.log(`Total:  ${passedTests + failedTests}`);
console.log(`Success Rate: ${((passedTests / (passedTests + failedTests)) * 100).toFixed(2)}%`);
console.log('='.repeat(70) + '\n');

if (failedTests === 0) {
    console.log('✓ ALL TESTS PASSED - Project is fully functional!\n');
    process.exit(0);
} else {
    console.log('✗ SOME TESTS FAILED - Please review errors above\n');
    process.exit(1);
}

// Made with Bob
