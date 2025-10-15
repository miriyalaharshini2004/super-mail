// Admin Authentication JavaScript for Super Mall

// Global variables for admin authentication
let adminUser = null;
let authStateListener = null;

// Initialize admin authentication
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin authentication initialized');
    
    // Check if we're on the login page
    if (window.location.pathname.includes('login.html')) {
        initializeLoginPage();
    }
    
    // Check if we're on the dashboard page
    if (window.location.pathname.includes('dashboard.html')) {
        checkAdminAuthentication();
    }
    
    // Setup Firebase authentication state listener
    setupAuthStateListener();
    
    // Log authentication initialization
    if (typeof logActivity === 'function') {
        logActivity('auth_init', 'Admin authentication system initialized');
    }
});

// Initialize login page functionality
function initializeLoginPage() {
    const loginForm = document.getElementById('loginForm');
    const forgotPasswordLink = document.getElementById('forgotPassword');
    const passwordToggle = document.getElementById('passwordToggle');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', handleForgotPassword);
    }
    
    if (passwordToggle) {
        passwordToggle.addEventListener('click', togglePasswordVisibility);
    }
    
    // Check for existing session
    checkExistingSession();
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const loginButton = document.getElementById('loginButton');
    const errorMessage = document.getElementById('loginError');
    
    // Validate inputs
    if (!email || !password) {
        showLoginError('Please enter both email and password');
        return;
    }
    
    if (!isValidEmail(email)) {
        showLoginError('Please enter a valid email address');
        return;
    }
    
    try {
        // Disable login button and show loading state
        loginButton.disabled = true;
        loginButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
        
        // Clear any previous error messages
        hideLoginError();
        
        // Log login attempt
        if (typeof logActivity === 'function') {
            logActivity('login_attempt', `Login attempt for: ${email}`);
        }
        
        // Sign in with Firebase
        const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Check if user is an admin
        const isAdmin = await checkAdminRole(user.uid);
        
        if (!isAdmin) {
            // Sign out and show error
            await firebase.auth().signOut();
            showLoginError('Access denied. Admin privileges required.');
            
            // Log unauthorized access attempt
            if (typeof logActivity === 'function') {
                logActivity('unauthorized_access', `Non-admin user attempted to access admin panel: ${email}`);
            }
            
            // Reset login button
            loginButton.disabled = false;
            loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            return;
        }
        
        // Store user session
        adminUser = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            lastLogin: new Date().toISOString()
        };
        
        // Store in session storage
        sessionStorage.setItem('currentUser', JSON.stringify(adminUser));
        sessionStorage.setItem('isAdmin', 'true');
        
        // Log successful login
        if (typeof logActivity === 'function') {
            logActivity('login_success', `Admin login successful: ${email}`);
        }
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
        
    } catch (error) {
        console.error('Login error:', error);
        
        // Handle specific Firebase auth errors
        let errorMessage = 'Login failed. Please try again.';
        
        switch (error.code) {
            case 'auth/invalid-email':
                errorMessage = 'Invalid email address.';
                break;
            case 'auth/user-disabled':
                errorMessage = 'This account has been disabled.';
                break;
            case 'auth/user-not-found':
                errorMessage = 'No account found with this email.';
                break;
            case 'auth/wrong-password':
                errorMessage = 'Incorrect password.';
                break;
            case 'auth/too-many-requests':
                errorMessage = 'Too many failed attempts. Please try again later.';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'Network error. Please check your connection.';
                break;
            default:
                errorMessage = error.message || 'Login failed. Please try again.';
        }
        
        showLoginError(errorMessage);
        
        // Log login error
        if (typeof logActivity === 'function') {
            logActivity('login_error', `Login error for ${email}: ${error.message}`);
        }
        
        // Reset login button
        loginButton.disabled = false;
        loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
    }
}

// Check admin role in Firestore
async function checkAdminRole(uid) {
    try {
        const userDoc = await firebase.firestore().collection('users').doc(uid).get();
        
        if (userDoc.exists) {
            const userData = userDoc.data();
            return userData.role === 'admin' || userData.isAdmin === true;
        }
        
        // If user document doesn't exist, check if user is the first admin (development)
        const usersSnapshot = await firebase.firestore().collection('users').get();
        return usersSnapshot.empty; // Allow access if no users exist (first admin)
        
    } catch (error) {
        console.error('Error checking admin role:', error);
        return false;
    }
}

// Handle forgot password
async function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = prompt('Please enter your email address:');
    
    if (!email) return;
    
    if (!isValidEmail(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    try {
        // Send password reset email
        await firebase.auth().sendPasswordResetEmail(email);
        
        alert('Password reset email sent! Please check your inbox.');
        
        // Log password reset request
        if (typeof logActivity === 'function') {
            logActivity('password_reset_request', `Password reset requested for: ${email}`);
        }
        
    } catch (error) {
        console.error('Password reset error:', error);
        
        let errorMessage = 'Failed to send reset email. Please try again.';
        
        switch (error.code) {
            case 'auth/invalid-email':
                errorMessage = 'Invalid email address.';
                break;
            case 'auth/user-not-found':
                errorMessage = 'No account found with this email.';
                break;
            default:
                errorMessage = error.message || 'Failed to send reset email.';
        }
        
        alert(errorMessage);
        
        // Log password reset error
        if (typeof logActivity === 'function') {
            logActivity('password_reset_error', `Password reset error for ${email}: ${error.message}`);
        }
    }
}

// Toggle password visibility
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('passwordToggle');
    
    if (passwordInput && toggleIcon) {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        
        // Update icon
        toggleIcon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
        
        // Log password toggle
        if (typeof logActivity === 'function') {
            logActivity('password_visibility_toggle', 'Password visibility toggled');
        }
    }
}

// Show login error
function showLoginError(message) {
    const errorElement = document.getElementById('loginError');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Auto-hide after 5 seconds
        setTimeout(hideLoginError, 5000);
    }
}

// Hide login error
function hideLoginError() {
    const errorElement = document.getElementById('loginError');
    if (errorElement) {
        errorElement.style.display = 'none';
        errorElement.textContent = '';
    }
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Check for existing session
function checkExistingSession() {
    const storedUser = sessionStorage.getItem('currentUser');
    const isAdmin = sessionStorage.getItem('isAdmin') === 'true';
    
    if (storedUser && isAdmin) {
        // Redirect to dashboard if already logged in
        window.location.href = 'dashboard.html';
    }
}

// Setup Firebase authentication state listener
function setupAuthStateListener() {
    authStateListener = firebase.auth().onAuthStateChanged(async (user) => {
        if (user) {
            // User is signed in
            const isAdmin = await checkAdminRole(user.uid);
            
            if (isAdmin) {
                adminUser = {
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName,
                    lastLogin: new Date().toISOString()
                };
                
                sessionStorage.setItem('currentUser', JSON.stringify(adminUser));
                sessionStorage.setItem('isAdmin', 'true');
                
                // Log authentication state change
                if (typeof logActivity === 'function') {
                    logActivity('auth_state_change', `User authenticated: ${user.email}`);
                }
            } else {
                // Not an admin, sign out
                await firebase.auth().signOut();
                sessionStorage.removeItem('currentUser');
                sessionStorage.removeItem('isAdmin');
                adminUser = null;
                
                // Log unauthorized access attempt
                if (typeof logActivity === 'function') {
                    logActivity('unauthorized_access', `Non-admin user attempted access: ${user.email}`);
                }
            }
        } else {
            // User is signed out
            adminUser = null;
            sessionStorage.removeItem('currentUser');
            sessionStorage.removeItem('isAdmin');
            
            // Log authentication state change
            if (typeof logActivity === 'function') {
                logActivity('auth_state_change', 'User signed out');
            }
        }
    });
}

// Check admin authentication for protected pages
async function checkAdminAuthentication() {
    const currentUser = firebase.auth().currentUser;
    
    if (!currentUser) {
        // No user logged in, redirect to login
        window.location.href = 'login.html';
        return;
    }
    
    // Check if user is admin
    const isAdmin = await checkAdminRole(currentUser.uid);
    
    if (!isAdmin) {
        // Not an admin, sign out and redirect
        await firebase.auth().signOut();
        window.location.href = 'login.html';
        
        // Log unauthorized access attempt
        if (typeof logActivity === 'function') {
            logActivity('unauthorized_access', `Non-admin user attempted to access dashboard: ${currentUser.email}`);
        }
        return;
    }
    
    // User is authenticated and is admin
    adminUser = {
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: currentUser.displayName,
        lastLogin: new Date().toISOString()
    };
    
    // Update UI with admin info
    updateAdminUI();
    
    // Log dashboard access
    if (typeof logActivity === 'function') {
        logActivity('dashboard_access', `Admin accessed dashboard: ${currentUser.email}`);
    }
}

// Update admin UI with user information
function updateAdminUI() {
    if (!adminUser) return;
    
    // Update admin name in header
    const adminNameElement = document.getElementById('adminName');
    if (adminNameElement) {
        adminNameElement.textContent = adminUser.displayName || adminUser.email;
    }
    
    // Update admin email in header
    const adminEmailElement = document.getElementById('adminEmail');
    if (adminEmailElement) {
        adminEmailElement.textContent = adminUser.email;
    }
    
    // Update last login time
    const lastLoginElement = document.getElementById('lastLogin');
    if (lastLoginElement && adminUser.lastLogin) {
        lastLoginElement.textContent = formatDateTime(adminUser.lastLogin);
    }
}

// Handle logout
async function handleLogout() {
    try {
        // Log logout attempt
        if (typeof logActivity === 'function') {
            logActivity('logout_attempt', `Logout attempt by: ${adminUser?.email}`);
        }
        
        // Sign out from Firebase
        await firebase.auth().signOut();
        
        // Clear session storage
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('isAdmin');
        adminUser = null;
        
        // Log successful logout
        if (typeof logActivity === 'function') {
            logActivity('logout_success', 'Admin logged out successfully');
        }
        
        // Redirect to login page
        window.location.href = 'login.html';
        
    } catch (error) {
        console.error('Logout error:', error);
        
        // Log logout error
        if (typeof logActivity === 'function') {
            logActivity('logout_error', `Logout error: ${error.message}`);
        }
        
        alert('Error logging out. Please try again.');
    }
}

// Format date and time
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Cleanup function for when page unloads
window.addEventListener('beforeunload', function() {
    if (authStateListener) {
        authStateListener();
    }
});

// Export functions for global use
window.handleLogout = handleLogout;