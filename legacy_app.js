/**
 * LEGACY MONOLITHIC APPLICATION
 * Typical enterprise Node.js app with technical debt
 * Perfect candidate for Hydra modernization
 */

const crypto = require('crypto');
const fs = require('fs');

// Global state (anti-pattern)
let userSessions = {};
let requestCount = 0;
let systemConfig = {
    maxLoginAttempts: 3,
    sessionTimeout: 3600000,
    encryptionKey: 'legacy-secret-key-12345'
};

// ============================================
// AUTHENTICATION MODULE (Lines 18-95)
// High complexity, tightly coupled
// ============================================

function authenticateUser(username, password) {
    requestCount++;
    
    // Validation logic mixed with business logic
    if (!username || !password) {
        return { success: false, error: 'Missing credentials' };
    }
    
    if (username.length < 3 || username.length > 50) {
        return { success: false, error: 'Invalid username length' };
    }
    
    if (password.length < 8) {
        return { success: false, error: 'Password too short' };
    }
    
    // Hardcoded user database (anti-pattern)
    const users = {
        'admin': { password: 'admin123!', role: 'administrator', id: 1 },
        'user1': { password: 'password123', role: 'user', id: 2 },
        'testuser': { password: 'test1234', role: 'user', id: 3 }
    };
    
    // Check if user exists
    if (!users[username]) {
        return { success: false, error: 'User not found' };
    }
    
    // Insecure password comparison (should use bcrypt)
    const user = users[username];
    if (user.password !== password) {
        return { success: false, error: 'Invalid password' };
    }
    
    // Generate session token (deterministic for testing)
    const sessionToken = crypto.createHash('sha256')
        .update(`${username}-${user.id}-session`)
        .digest('hex');
    const sessionData = {
        username: username,
        userId: user.id,
        role: user.role,
        createdAt: Date.now(),
        expiresAt: Date.now() + systemConfig.sessionTimeout
    };
    
    // Store in global state
    userSessions[sessionToken] = sessionData;
    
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

function validateSession(token) {
    requestCount++;
    
    if (!token) {
        return { valid: false, error: 'No token provided' };
    }
    
    const session = userSessions[token];
    
    if (!session) {
        return { valid: false, error: 'Session not found' };
    }
    
    // Check expiration
    if (Date.now() > session.expiresAt) {
        delete userSessions[token];
        return { valid: false, error: 'Session expired' };
    }
    
    return { valid: true, session: session };
}

// ============================================
// DATA PROCESSING MODULE (Lines 97-180)
// Complex business logic with side effects
// ============================================

function processUserData(userId, data) {
    requestCount++;
    
    // Input validation
    if (!userId || typeof userId !== 'number') {
        return { success: false, error: 'Invalid user ID' };
    }
    
    if (!data || typeof data !== 'object') {
        return { success: false, error: 'Invalid data format' };
    }
    
    // Complex transformation logic
    let processedData = {};
    
    // Normalize email
    if (data.email) {
        processedData.email = data.email.toLowerCase().trim();
        
        // Email validation (regex anti-pattern in business logic)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(processedData.email)) {
            return { success: false, error: 'Invalid email format' };
        }
    }
    
    // Process phone number
    if (data.phone) {
        // Remove all non-numeric characters
        let cleanPhone = data.phone.replace(/\D/g, '');
        
        // Format as (XXX) XXX-XXXX
        if (cleanPhone.length === 10) {
            processedData.phone = `(${cleanPhone.slice(0,3)}) ${cleanPhone.slice(3,6)}-${cleanPhone.slice(6)}`;
        } else if (cleanPhone.length === 11 && cleanPhone[0] === '1') {
            cleanPhone = cleanPhone.slice(1);
            processedData.phone = `(${cleanPhone.slice(0,3)}) ${cleanPhone.slice(3,6)}-${cleanPhone.slice(6)}`;
        } else {
            return { success: false, error: 'Invalid phone number' };
        }
    }
    
    // Calculate age from birthdate
    if (data.birthdate) {
        const birthDate = new Date(data.birthdate);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        processedData.age = age;
        processedData.birthdate = data.birthdate;
        
        if (age < 18) {
            processedData.isMinor = true;
        } else {
            processedData.isMinor = false;
        }
    }
    
    // Address normalization
    if (data.address) {
        processedData.address = {
            street: data.address.street ? data.address.street.trim() : '',
            city: data.address.city ? data.address.city.trim() : '',
            state: data.address.state ? data.address.state.toUpperCase().trim() : '',
            zip: data.address.zip ? data.address.zip.replace(/\D/g, '').slice(0, 5) : ''
        };
    }
    
    // Add metadata (use fixed timestamp for deterministic testing)
    processedData.userId = userId;
    processedData.processedAt = '2026-05-02T00:00:00.000Z';
    processedData.version = '1.0';
    
    return { success: true, data: processedData };
}

// ============================================
// REPORTING MODULE (Lines 182-250)
// File I/O mixed with business logic
// ============================================

function generateUserReport(userId) {
    requestCount++;
    
    // Simulate fetching user data
    const userData = {
        id: userId,
        username: `user${userId}`,
        email: `user${userId}@example.com`,
        loginCount: Math.floor(Math.random() * 100),
        lastLogin: new Date().toISOString(),
        accountCreated: new Date(Date.now() - Math.random() * 31536000000).toISOString()
    };
    
    // Calculate statistics
    const accountAgeMs = Date.now() - new Date(userData.accountCreated).getTime();
    const accountAgeDays = Math.floor(accountAgeMs / (1000 * 60 * 60 * 24));
    const avgLoginsPerDay = accountAgeDays > 0 ? (userData.loginCount / accountAgeDays).toFixed(2) : 0;
    
    // Build report
    const report = {
        reportId: crypto.randomBytes(16).toString('hex'),
        generatedAt: new Date().toISOString(),
        userId: userId,
        username: userData.username,
        email: userData.email,
        statistics: {
            totalLogins: userData.loginCount,
            accountAgeDays: accountAgeDays,
            averageLoginsPerDay: parseFloat(avgLoginsPerDay),
            lastLoginDate: userData.lastLogin
        },
        status: userData.loginCount > 50 ? 'active' : 'inactive',
        riskScore: calculateRiskScore(userData)
    };
    
    // Side effect: Write to file system
    try {
        const reportDir = './reports';
        if (!fs.existsSync(reportDir)) {
            fs.mkdirSync(reportDir, { recursive: true });
        }
        
        const filename = `${reportDir}/user_${userId}_${Date.now()}.json`;
        fs.writeFileSync(filename, JSON.stringify(report, null, 2));
        
        report.savedTo = filename;
    } catch (error) {
        report.fileError = error.message;
    }
    
    return report;
}

function calculateRiskScore(userData) {
    // Complex risk calculation logic
    let score = 0;
    
    // Low login frequency increases risk
    const accountAgeMs = Date.now() - new Date(userData.accountCreated).getTime();
    const accountAgeDays = Math.floor(accountAgeMs / (1000 * 60 * 60 * 24));
    const loginsPerDay = accountAgeDays > 0 ? userData.loginCount / accountAgeDays : 0;
    
    if (loginsPerDay < 0.1) score += 30;
    else if (loginsPerDay < 0.5) score += 15;
    
    // Recent activity reduces risk
    const lastLoginMs = Date.now() - new Date(userData.lastLogin).getTime();
    const daysSinceLogin = Math.floor(lastLoginMs / (1000 * 60 * 60 * 24));
    
    if (daysSinceLogin > 90) score += 40;
    else if (daysSinceLogin > 30) score += 20;
    else if (daysSinceLogin > 7) score += 10;
    
    return Math.min(score, 100);
}

// ============================================
// ENCRYPTION MODULE (Lines 252-310)
// Insecure crypto implementation
// ============================================

function encryptData(data) {
    requestCount++;
    
    if (!data) {
        return { success: false, error: 'No data provided' };
    }
    
    try {
        // Convert data to string
        const dataString = typeof data === 'string' ? data : JSON.stringify(data);
        
        // Use legacy encryption (insecure - for demo purposes)
        const cipher = crypto.createCipher('aes-256-cbc', systemConfig.encryptionKey);
        let encrypted = cipher.update(dataString, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        return {
            success: true,
            encrypted: encrypted,
            algorithm: 'aes-256-cbc',
            timestamp: Date.now()
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function decryptData(encryptedData) {
    requestCount++;
    
    if (!encryptedData) {
        return { success: false, error: 'No encrypted data provided' };
    }
    
    try {
        const decipher = crypto.createDecipher('aes-256-cbc', systemConfig.encryptionKey);
        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        // Try to parse as JSON
        try {
            const parsed = JSON.parse(decrypted);
            return { success: true, data: parsed };
        } catch {
            return { success: true, data: decrypted };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// UTILITY FUNCTIONS (Lines 312-360)
// Mixed concerns and global state access
// ============================================

function getSystemStats() {
    return {
        totalRequests: requestCount,
        activeSessions: Object.keys(userSessions).length,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        timestamp: new Date().toISOString()
    };
}

function cleanupExpiredSessions() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const token in userSessions) {
        if (userSessions[token].expiresAt < now) {
            delete userSessions[token];
            cleaned++;
        }
    }
    
    return { cleaned: cleaned, remaining: Object.keys(userSessions).length };
}

function resetSystem() {
    userSessions = {};
    requestCount = 0;
    return { success: true, message: 'System reset complete' };
}

// ============================================
// EXPORTS
// ============================================

module.exports = {
    // Authentication
    authenticateUser,
    validateSession,
    
    // Data Processing
    processUserData,
    
    // Reporting
    generateUserReport,
    calculateRiskScore,
    
    // Encryption
    encryptData,
    decryptData,
    
    // Utilities
    getSystemStats,
    cleanupExpiredSessions,
    resetSystem,
    
    // For testing
    _getGlobalState: () => ({ userSessions, requestCount, systemConfig })
};

// Made with Bob
