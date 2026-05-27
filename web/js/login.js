// ========================================
// Configuration
// ========================================

const API_BASE_URL = 'http://localhost:8000/api';

// ========================================
// DOM Elements
// ========================================

const authTabs = document.querySelectorAll('.auth-tab');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loadingOverlay = document.getElementById('loadingOverlay');
const togglePasswordButtons = document.querySelectorAll('.toggle-password');

// ========================================
// Tab Switching
// ========================================

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;

        // Update active tab
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Show corresponding form
        if (tabName === 'login') {
            loginForm.classList.add('active');
            registerForm.classList.remove('active');
        } else {
            registerForm.classList.add('active');
            loginForm.classList.remove('active');
        }
    });
});

// ========================================
// Password Toggle
// ========================================

togglePasswordButtons.forEach(button => {
    button.addEventListener('click', () => {
        const input = button.parentElement.querySelector('input');
        const type = input.type === 'password' ? 'text' : 'password';
        input.type = type;

        // Change icon (optional - you can add different SVGs)
        button.style.color = type === 'text' ? 'var(--primary)' : 'var(--text-tertiary)';
    });
});

// ========================================
// Password Strength Indicator
// ========================================

const registerPassword = document.getElementById('registerPassword');
if (registerPassword) {
    registerPassword.addEventListener('input', (e) => {
        const password = e.target.value;
        const strength = calculatePasswordStrength(password);
        updatePasswordStrength(strength);
    });
}

function calculatePasswordStrength(password) {
    let strength = 0;

    if (password.length >= 8) strength += 25;
    if (password.length >= 12) strength += 25;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;
    if (/\d/.test(password)) strength += 12.5;
    if (/[^a-zA-Z\d]/.test(password)) strength += 12.5;

    return Math.min(strength, 100);
}

function updatePasswordStrength(strength) {
    const strengthFill = document.querySelector('.strength-fill');
    const strengthText = document.querySelector('.strength-text');

    if (!strengthFill || !strengthText) return;

    strengthFill.style.width = `${strength}%`;

    if (strength < 25) {
        strengthFill.style.background = 'var(--danger)';
        strengthText.textContent = 'Weak';
        strengthText.style.color = 'var(--danger)';
    } else if (strength < 50) {
        strengthFill.style.background = 'var(--warning)';
        strengthText.textContent = 'Fair';
        strengthText.style.color = 'var(--warning)';
    } else if (strength < 75) {
        strengthFill.style.background = 'var(--info)';
        strengthText.textContent = 'Good';
        strengthText.style.color = 'var(--info)';
    } else {
        strengthFill.style.background = 'var(--success)';
        strengthText.textContent = 'Strong';
        strengthText.style.color = 'var(--success)';
    }
}

// ========================================
// Form Submission - Login
// ========================================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Validate
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }

    // Show loading
    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            // Save token
            const storage = rememberMe ? localStorage : sessionStorage;
            storage.setItem('authToken', data.access_token);
            storage.setItem('userInfo', JSON.stringify(data.user));

            showNotification('Login successful! Redirecting...', 'success');

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            let errorMessage = 'Login failed. Please check your credentials.';
            if (data.detail) {
                if (typeof data.detail === 'string') {
                    errorMessage = data.detail;
                } else if (Array.isArray(data.detail)) {
                    errorMessage = data.detail.map(err => err.msg).join('. ');
                } else {
                    errorMessage = JSON.stringify(data.detail);
                }
            }
            showNotification(errorMessage, 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Connection error. Please try again later.', 'error');
    } finally {
        hideLoading();
    }
});

// ========================================
// Form Submission - Register
// ========================================

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const terms = document.getElementById('terms').checked;

    // Validate
    if (name.length < 2) {
        showNotification('Please enter your full name', 'error');
        return;
    }

    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    if (password.length < 8) {
        showNotification('Password must be at least 8 characters', 'error');
        return;
    }

    if (!terms) {
        showNotification('Please accept the Terms of Service', 'error');
        return;
    }

    // Show loading
    showLoading();

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name,
                email,
                password
            }),
        });

        const data = await response.json();

        if (response.ok) {
            // Save token
            localStorage.setItem('authToken', data.access_token);
            localStorage.setItem('userInfo', JSON.stringify(data.user));

            showNotification('Registration successful! Redirecting...', 'success');

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            let errorMessage = 'Registration failed. Please try again.';
            if (data.detail) {
                if (typeof data.detail === 'string') {
                    errorMessage = data.detail;
                } else if (Array.isArray(data.detail)) {
                    // Pydantic validation error
                    errorMessage = data.detail.map(err => err.msg).join('. ');
                } else {
                    errorMessage = JSON.stringify(data.detail);
                }
            }
            showNotification(errorMessage, 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Connection error. Please try again later.', 'error');
    } finally {
        hideLoading();
    }
});

// ========================================
// Social Login Handlers
// ========================================

const googleBtn = document.querySelector('.social-btn.google') || document.querySelector('.btn-google');
const appleBtn = document.querySelector('.social-btn.apple');

googleBtn?.addEventListener('click', () => {
    showNotification('Google login coming soon!', 'info');
    // Implement OAuth flow
    // window.location.href = `${API_BASE_URL}/auth/google`;
});

appleBtn?.addEventListener('click', () => {
    showNotification('Apple login coming soon!', 'info');
    // Implement OAuth flow
    // window.location.href = `${API_BASE_URL}/auth/apple`;
});

// ========================================
// Utility Functions
// ========================================

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showLoading() {
    loadingOverlay.classList.add('active');
}

function hideLoading() {
    loadingOverlay.classList.remove('active');
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--danger)' : 'var(--info)'};
        color: white;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        max-width: 400px;
        font-size: 0.938rem;
        font-weight: 500;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ========================================
// Demo Mode (for testing without backend)
// ========================================

// Uncomment for demo mode
/*
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading();
    
    setTimeout(() => {
        localStorage.setItem('authToken', 'demo-token');
        localStorage.setItem('userInfo', JSON.stringify({
            name: 'Demo User',
            email: 'demo@example.com'
        }));
        hideLoading();
        showNotification('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    }, 1500);
});
*/

// ========================================
// Auto-fill for development (remove in production)
// ========================================

if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('Development mode: Auto-fill enabled');
    // You can add auto-fill logic here for faster testing
}
