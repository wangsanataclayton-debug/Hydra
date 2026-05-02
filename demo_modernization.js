/**
 * HYDRA MODERNIZATION DEMONSTRATION
 * Shows the Shadow Router pattern in action with legacy code modernization
 */

const legacyApp = require('./legacy_app');
const { ShadowRouter, ModernizationOrchestrator } = require('../backend/shadow_router_js');

// ============================================
// MODERN IMPLEMENTATIONS
// These are the refactored, cloud-native versions
// ============================================

class ModernAuthService {
    /**
     * Modern authentication - clean, testable, single responsibility
     */
    static authenticate(username, password) {
        // Input validation
        if (!username || !password) {
            return { success: false, error: 'Missing credentials' };
        }
        
        if (username.length < 3 || username.length > 50) {
            return { success: false, error: 'Invalid username length' };
        }
        
        if (password.length < 8) {
            return { success: false, error: 'Password too short' };
        }
        
        // User lookup (would be database in production)
        const users = {
            'admin': { password: 'admin123!', role: 'administrator', id: 1 },
            'user1': { password: 'password123', role: 'user', id: 2 },
            'testuser': { password: 'test1234', role: 'user', id: 3 }
        };
        
        if (!users[username]) {
            return { success: false, error: 'User not found' };
        }
        
        const user = users[username];
        if (user.password !== password) {
            return { success: false, error: 'Invalid password' };
        }
        
        // Generate session (deterministic for testing)
        const crypto = require('crypto');
        const sessionToken = crypto.createHash('sha256')
            .update(`${username}-${user.id}-session`)
            .digest('hex');
        
        return {
            success: true,
            token: sessionToken,
            user: {
                id: user.id,
                username: username,
                role: user.role
            }
        };
    }
}

class ModernDataProcessor {
    /**
     * Modern data processing - functional, immutable, composable
     */
    static processUserData(userId, data) {
        if (!userId || typeof userId !== 'number') {
            return { success: false, error: 'Invalid user ID' };
        }
        
        if (!data || typeof data !== 'object') {
            return { success: false, error: 'Invalid data format' };
        }
        
        const processedData = {};
        
        // Email normalization
        if (data.email) {
            processedData.email = this.normalizeEmail(data.email);
            if (!this.isValidEmail(processedData.email)) {
                return { success: false, error: 'Invalid email format' };
            }
        }
        
        // Phone formatting
        if (data.phone) {
            const formatted = this.formatPhone(data.phone);
            if (!formatted) {
                return { success: false, error: 'Invalid phone number' };
            }
            processedData.phone = formatted;
        }
        
        // Age calculation
        if (data.birthdate) {
            const age = this.calculateAge(data.birthdate);
            processedData.age = age;
            processedData.birthdate = data.birthdate;
            processedData.isMinor = age < 18;
        }
        
        // Address normalization
        if (data.address) {
            processedData.address = this.normalizeAddress(data.address);
        }
        
        // Metadata (use fixed timestamp for deterministic testing)
        processedData.userId = userId;
        processedData.processedAt = '2026-05-02T00:00:00.000Z';
        processedData.version = '1.0';
        
        return { success: true, data: processedData };
    }
    
    static normalizeEmail(email) {
        return email.toLowerCase().trim();
    }
    
    static isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    
    static formatPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        
        if (cleaned.length === 10) {
            return `(${cleaned.slice(0,3)}) ${cleaned.slice(3,6)}-${cleaned.slice(6)}`;
        } else if (cleaned.length === 11 && cleaned[0] === '1') {
            const digits = cleaned.slice(1);
            return `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}`;
        }
        
        return null;
    }
    
    static calculateAge(birthdate) {
        const birth = new Date(birthdate);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        
        return age;
    }
    
    static normalizeAddress(address) {
        return {
            street: address.street ? address.street.trim() : '',
            city: address.city ? address.city.trim() : '',
            state: address.state ? address.state.toUpperCase().trim() : '',
            zip: address.zip ? address.zip.replace(/\D/g, '').slice(0, 5) : ''
        };
    }
}

// ============================================
// DEMONSTRATION SCENARIOS
// ============================================

function demonstrateAuthentication() {
    console.log('\n' + '='.repeat(60));
    console.log('SCENARIO 1: Authentication Modernization');
    console.log('='.repeat(60));
    
    const router = new ShadowRouter('shadow-logs/auth');
    
    // Test cases
    const testCases = [
        { username: 'admin', password: 'admin123!' },
        { username: 'user1', password: 'password123' },
        { username: 'invalid', password: 'wrongpass' },
        { username: 'testuser', password: 'test1234' }
    ];
    
    console.log('\nExecuting parallel authentication tests...\n');
    
    testCases.forEach((testCase, index) => {
        console.log(`Test ${index + 1}: ${testCase.username}`);
        
        const [result, report] = router.executeParallel(
            legacyApp.authenticateUser,
            (username, password) => ModernAuthService.authenticate(username, password),
            testCase.username,
            testCase.password
        );
        
        console.log(`  Result: ${result.success ? 'SUCCESS' : 'FAILED'}`);
        console.log(`  Parity: ${report.parity_status}`);
        console.log(`  Performance: Legacy ${report.legacy_time_ms}ms | Modern ${report.modern_time_ms}ms`);
        console.log('');
    });
    
    const summary = router.generateSummaryReport();
    console.log('Authentication Summary:');
    console.log(`  Parity Rate: ${summary.parity_percentage}%`);
    console.log(`  Performance Improvement: ${summary.performance_improvement}%`);
}

function demonstrateDataProcessing() {
    console.log('\n' + '='.repeat(60));
    console.log('SCENARIO 2: Data Processing Modernization');
    console.log('='.repeat(60));
    
    const router = new ShadowRouter('shadow-logs/data');
    
    // Test cases
    const testCases = [
        {
            userId: 1,
            data: {
                email: '  TEST@EXAMPLE.COM  ',
                phone: '1234567890',
                birthdate: '1990-01-15'
            }
        },
        {
            userId: 2,
            data: {
                email: 'user@test.com',
                phone: '19876543210',
                address: {
                    street: '123 Main St',
                    city: 'TestCity',
                    state: 'ca',
                    zip: '12345'
                }
            }
        }
    ];
    
    console.log('\nExecuting parallel data processing tests...\n');
    
    testCases.forEach((testCase, index) => {
        console.log(`Test ${index + 1}: User ${testCase.userId}`);
        
        const [result, report] = router.executeParallel(
            legacyApp.processUserData,
            (userId, data) => ModernDataProcessor.processUserData(userId, data),
            testCase.userId,
            testCase.data
        );
        
        console.log(`  Result: ${result.success ? 'SUCCESS' : 'FAILED'}`);
        console.log(`  Parity: ${report.parity_status}`);
        console.log(`  Performance: Legacy ${report.legacy_time_ms}ms | Modern ${report.modern_time_ms}ms`);
        console.log('');
    });
    
    const summary = router.generateSummaryReport();
    console.log('Data Processing Summary:');
    console.log(`  Parity Rate: ${summary.parity_percentage}%`);
    console.log(`  Performance Improvement: ${summary.performance_improvement}%`);
}

function demonstrateFuzzing() {
    console.log('\n' + '='.repeat(60));
    console.log('SCENARIO 3: Fuzzing Test for Parity Verification');
    console.log('='.repeat(60));
    
    const router = new ShadowRouter('shadow-logs/fuzzing');
    
    // Input generator for authentication
    const authInputGenerator = () => {
        const usernames = ['admin', 'user1', 'testuser', 'invalid', 'test'];
        const passwords = ['admin123!', 'password123', 'test1234', 'wrong', '12345678'];
        
        return {
            username: usernames[Math.floor(Math.random() * usernames.length)],
            password: passwords[Math.floor(Math.random() * passwords.length)]
        };
    };
    
    console.log('\nRunning 100 fuzzing iterations...\n');
    
    const fuzzingReport = router.fuzzingTest(
        (input) => legacyApp.authenticateUser(input.username, input.password),
        (input) => ModernAuthService.authenticate(input.username, input.password),
        authInputGenerator,
        100
    );
    
    console.log('\nFuzzing Results:');
    console.log(`  Total Tests: ${fuzzingReport.iterations}`);
    console.log(`  Matches: ${fuzzingReport.matches}`);
    console.log(`  Drifts: ${fuzzingReport.drifts}`);
    console.log(`  Errors: ${fuzzingReport.errors}`);
    console.log(`  Success Rate: ${fuzzingReport.success_rate}%`);
}

function demonstrateOrchestration() {
    console.log('\n' + '='.repeat(60));
    console.log('SCENARIO 4: Full Modernization Orchestration');
    console.log('='.repeat(60));
    
    const orchestrator = new ModernizationOrchestrator(40);
    
    console.log('\nPhase 1: Discovery');
    orchestrator.executeBobCommand(
        'Analyze legacy_app.js and generate dependency map',
        'discovery'
    );
    
    console.log('\nPhase 2: Extraction - Authentication Module');
    orchestrator.executeBobCommand(
        'Extract authentication logic (lines 18-95) to ModernAuthService',
        'extraction'
    );
    
    console.log('\nPhase 3: Extraction - Data Processing Module');
    orchestrator.executeBobCommand(
        'Extract data processing logic (lines 97-180) to ModernDataProcessor',
        'extraction'
    );
    
    console.log('\nPhase 4: Verification');
    orchestrator.executeBobCommand(
        'Run fuzzing tests with 1000 iterations',
        'verification'
    );
    
    console.log('\nPhase 5: Optimization');
    orchestrator.executeBobCommand(
        'Optimize modern implementations for cloud deployment',
        'optimization'
    );
    
    const finalReport = orchestrator.generateFinalReport();
    
    console.log('\nModernization Complete!');
    console.log(`Status: ${finalReport.status}`);
    console.log(`Bobcoin Efficiency: ${finalReport.bobcoin_efficiency}%`);
}

// ============================================
// MAIN EXECUTION
// ============================================

function main() {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         HYDRA: DETERMINISTIC MODERNIZATION                ║');
    console.log('║           Live Demonstration of Shadow Router              ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    
    // Reset system
    legacyApp.resetSystem();
    
    // Run all demonstration scenarios
    demonstrateAuthentication();
    demonstrateDataProcessing();
    demonstrateFuzzing();
    demonstrateOrchestration();
    
    console.log('\n' + '='.repeat(60));
    console.log('DEMONSTRATION COMPLETE');
    console.log('='.repeat(60));
    console.log('\nCheck shadow-logs/ directory for detailed parity reports.');
    console.log('All logs are in JSON format for easy integration with dashboards.\n');
}

// Run if executed directly
if (require.main === module) {
    main();
}

module.exports = {
    ModernAuthService,
    ModernDataProcessor,
    demonstrateAuthentication,
    demonstrateDataProcessing,
    demonstrateFuzzing,
    demonstrateOrchestration
};

// Made with Bob
