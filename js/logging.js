// Logging Utility for Super Mall Application

// Logging configuration
const LOG_CONFIG = {
    enabled: true,
    level: 'info', // debug, info, warn, error
    maxEntries: 1000,
    storageKey: 'superMallLogs',
    includeTimestamp: true,
    includeUserInfo: true,
    includeStackTrace: false
};

// Log levels hierarchy
const LOG_LEVELS = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3
};

// Initialize logging system
document.addEventListener('DOMContentLoaded', function() {
    console.log('Logging system initialized');
    
    // Setup logging for window errors
    setupGlobalErrorLogging();
    
    // Setup logging for unhandled promise rejections
    setupUnhandledRejectionLogging();
    
    // Log system initialization
    logActivity('system_init', 'Logging system initialized');
});

// Setup global error logging
function setupGlobalErrorLogging() {
    window.addEventListener('error', function(event) {
        const errorInfo = {
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            error: event.error ? event.error.stack : null,
            url: window.location.href,
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString()
        };
        
        // Log the error
        logError('window_error', 'JavaScript error occurred', errorInfo);
        
        // Also log to console for development
        console.error('Global error:', errorInfo);
    });
}

// Setup unhandled promise rejection logging
function setupUnhandledRejectionLogging() {
    window.addEventListener('unhandledrejection', function(event) {
        const errorInfo = {
            reason: event.reason,
            promise: event.promise,
            url: window.location.href,
            timestamp: new Date().toISOString()
        };
        
        // Log the rejection
        logError('unhandled_promise', 'Unhandled promise rejection', errorInfo);
        
        // Also log to console for development
        console.error('Unhandled promise rejection:', errorInfo);
    });
}

// Main logging function
function logActivity(action, description, data = null, level = 'info') {
    // Check if logging is enabled and level is appropriate
    if (!LOG_CONFIG.enabled || LOG_LEVELS[level] < LOG_LEVELS[LOG_CONFIG.level]) {
        return;
    }
    
    try {
        // Create log entry
        const logEntry = {
            id: generateLogId(),
            timestamp: new Date().toISOString(),
            action: action,
            description: description,
            level: level,
            data: data,
            user: getCurrentUserInfo(),
            sessionId: getSessionId(),
            url: window.location.href,
            userAgent: navigator.userAgent,
            platform: navigator.platform
        };
        
        // Add stack trace if enabled and level is error or higher
        if (LOG_CONFIG.includeStackTrace && LOG_LEVELS[level] >= LOG_LEVELS.error) {
            logEntry.stackTrace = new Error().stack;
        }
        
        // Store log entry
        storeLogEntry(logEntry);
        
        // Also log to console for development
        if (level === 'error') {
            console.error(`[${level.toUpperCase()}] ${action}: ${description}`, data);
        } else if (level === 'warn') {
            console.warn(`[${level.toUpperCase()}] ${action}: ${description}`, data);
        } else if (level === 'debug') {
            console.debug(`[${level.toUpperCase()}] ${action}: ${description}`, data);
        } else {
            console.log(`[${level.toUpperCase()}] ${action}: ${description}`, data);
        }
        
    } catch (error) {
        // If logging fails, at least try to log to console
        console.error('Logging system error:', error);
    }
}

// Convenience functions for different log levels
function logDebug(action, description, data = null) {
    logActivity(action, description, data, 'debug');
}

function logInfo(action, description, data = null) {
    logActivity(action, description, data, 'info');
}

function logWarn(action, description, data = null) {
    logActivity(action, description, data, 'warn');
}

function logError(action, description, data = null) {
    logActivity(action, description, data, 'error');
}

// Generate unique log ID
function generateLogId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `log_${timestamp}_${random}`;
}

// Get current user information
function getCurrentUserInfo() {
    if (!LOG_CONFIG.includeUserInfo) {
        return null;
    }
    
    try {
        // Check for Firebase auth user
        if (firebase && firebase.auth() && firebase.auth().currentUser) {
            const user = firebase.auth().currentUser;
            return {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                emailVerified: user.emailVerified,
                creationTime: user.metadata.creationTime,
                lastSignInTime: user.metadata.lastSignInTime
            };
        }
        
        // Check for session storage user
        const sessionUser = sessionStorage.getItem('currentUser');
        if (sessionUser) {
            return JSON.parse(sessionUser);
        }
        
        // Return anonymous user info
        return {
            uid: 'anonymous',
            sessionId: getSessionId(),
            ip: 'unknown' // Could be enhanced with IP detection
        };
        
    } catch (error) {
        return {
            uid: 'unknown',
            error: error.message
        };
    }
}

// Get session ID
function getSessionId() {
    let sessionId = sessionStorage.getItem('sessionId');
    
    if (!sessionId) {
        sessionId = generateSessionId();
        sessionStorage.setItem('sessionId', sessionId);
    }
    
    return sessionId;
}

// Generate session ID
function generateSessionId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `session_${timestamp}_${random}`;
}

// Store log entry
function storeLogEntry(logEntry) {
    try {
        // Get existing logs
        let logs = getStoredLogs();
        
        // Add new log entry
        logs.push(logEntry);
        
        // Trim logs if exceeding max entries
        if (logs.length > LOG_CONFIG.maxEntries) {
            logs = logs.slice(-LOG_CONFIG.maxEntries);
        }
        
        // Store logs in localStorage
        localStorage.setItem(LOG_CONFIG.storageKey, JSON.stringify(logs));
        
        // Also store in Firebase if available
        storeLogInFirebase(logEntry);
        
    } catch (error) {
        console.error('Error storing log entry:', error);
        throw error;
    }
}

// Get stored logs
function getStoredLogs() {
    try {
        const logs = localStorage.getItem(LOG_CONFIG.storageKey);
        return logs ? JSON.parse(logs) : [];
    } catch (error) {
        console.error('Error retrieving stored logs:', error);
        return [];
    }
}

// Store log in Firebase
async function storeLogInFirebase(logEntry) {
    try {
        // Check if Firebase is available and user is authenticated
        if (firebase && firebase.firestore() && firebase.auth().currentUser) {
            // Store in Firebase Firestore
            await firebase.firestore().collection('logs').add({
                ...logEntry,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
    } catch (error) {
        // If Firebase storage fails, continue with local storage only
        console.warn('Failed to store log in Firebase:', error);
    }
}

// Get logs with filtering options
function getLogs(options = {}) {
    try {
        let logs = getStoredLogs();
        
        // Filter by level
        if (options.level) {
            const minLevel = LOG_LEVELS[options.level];
            logs = logs.filter(log => LOG_LEVELS[log.level] >= minLevel);
        }
        
        // Filter by action
        if (options.action) {
            logs = logs.filter(log => log.action === options.action);
        }
        
        // Filter by time range
        if (options.startDate) {
            const startDate = new Date(options.startDate);
            logs = logs.filter(log => new Date(log.timestamp) >= startDate);
        }
        
        if (options.endDate) {
            const endDate = new Date(options.endDate);
            logs = logs.filter(log => new Date(log.timestamp) <= endDate);
        }
        
        // Filter by user
        if (options.userId) {
            logs = logs.filter(log => log.user && log.user.uid === options.userId);
        }
        
        // Sort by timestamp (newest first)
        logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        // Limit number of results
        if (options.limit) {
            logs = logs.slice(0, options.limit);
        }
        
        return logs;
        
    } catch (error) {
        console.error('Error getting logs:', error);
        return [];
    }
}

// Export logs to various formats
function exportLogs(format = 'json', options = {}) {
    try {
        const logs = getLogs(options);
        
        switch (format.toLowerCase()) {
            case 'json':
                return JSON.stringify(logs, null, 2);
                
            case 'csv':
                return convertLogsToCSV(logs);
                
            case 'txt':
                return convertLogsToText(logs);
                
            default:
                throw new Error(`Unsupported format: ${format}`);
        }
        
    } catch (error) {
        console.error('Error exporting logs:', error);
        throw error;
    }
}

// Convert logs to CSV format
function convertLogsToCSV(logs) {
    if (logs.length === 0) return '';
    
    const headers = ['Timestamp', 'Level', 'Action', 'Description', 'User', 'Session ID'];
    const rows = logs.map(log => [
        log.timestamp,
        log.level,
        log.action,
        log.description,
        log.user ? log.user.email || log.user.uid : 'anonymous',
        log.sessionId
    ]);
    
    return [headers, ...rows].map(row => 
        row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
}

// Convert logs to text format
function convertLogsToText(logs) {
    return logs.map(log => 
        `[${log.timestamp}] [${log.level.toUpperCase()}] ${log.action}: ${log.description}`
    ).join('\n');
}

// Clear logs
function clearLogs() {
    try {
        localStorage.removeItem(LOG_CONFIG.storageKey);
        
        // Log the clearing action
        logActivity('logs_cleared', 'All logs have been cleared');
        
        console.log('All logs cleared successfully');
        
    } catch (error) {
        console.error('Error clearing logs:', error);
        throw error;
    }
}

// Get log statistics
function getLogStatistics() {
    try {
        const logs = getStoredLogs();
        
        const stats = {
            totalLogs: logs.length,
            levelCounts: {},
            actionCounts: {},
            userCounts: {},
            dateRange: {
                earliest: null,
                latest: null
            }
        };
        
        // Count by level
        Object.keys(LOG_LEVELS).forEach(level => {
            stats.levelCounts[level] = logs.filter(log => log.level === level).length;
        });
        
        // Count by action
        logs.forEach(log => {
            stats.actionCounts[log.action] = (stats.actionCounts[log.action] || 0) + 1;
        });
        
        // Count by user
        logs.forEach(log => {
            const userId = log.user ? log.user.uid : 'anonymous';
            stats.userCounts[userId] = (stats.userCounts[userId] || 0) + 1;
        });
        
        // Get date range
        if (logs.length > 0) {
            const timestamps = logs.map(log => new Date(log.timestamp));
            stats.dateRange.earliest = new Date(Math.min(...timestamps));
            stats.dateRange.latest = new Date(Math.max(...timestamps));
        }
        
        return stats;
        
    } catch (error) {
        console.error('Error getting log statistics:', error);
        return null;
    }
}

// Setup logging configuration
function configureLogging(options) {
    Object.assign(LOG_CONFIG, options);
    
    logActivity('logging_configured', 'Logging configuration updated', options);
}

// Performance logging
function logPerformance(metric, value, metadata = {}) {
    logActivity('performance', `${metric}: ${value}ms`, {
        metric: metric,
        value: value,
        ...metadata
    }, 'debug');
}

// User action logging
function logUserAction(action, element, metadata = {}) {
    const elementInfo = {
        tagName: element.tagName,
        id: element.id,
        className: element.className,
        textContent: element.textContent ? element.textContent.substring(0, 100) : '',
        href: element.href || null,
        type: element.type || null
    };
    
    logActivity('user_action', `User ${action} on ${element.tagName}`, {
        action: action,
        element: elementInfo,
        ...metadata
    }, 'info');
}

// Export functions for global use
window.logActivity = logActivity;
window.logDebug = logDebug;
window.logInfo = logInfo;
window.logWarn = logWarn;
window.logError = logError;
window.getLogs = getLogs;
window.exportLogs = exportLogs;
window.clearLogs = clearLogs;
window.getLogStatistics = getLogStatistics;
window.configureLogging = configureLogging;
window.logPerformance = logPerformance;
window.logUserAction = logUserAction;