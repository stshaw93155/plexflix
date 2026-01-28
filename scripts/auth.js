/**
 * PLEXFLIX - Authentication Logic
 */

import { setAuthToken, setUserData, isAuthenticated } from './storage.js';
import { APP_CONFIG } from './config.js';

// Redirect if already authenticated
if (isAuthenticated() && (window.location.pathname.includes('login') || window.location.pathname.includes('signup'))) {
    window.location.href = APP_CONFIG.ROUTES.HOME;
}

// Password toggle functionality
function setupPasswordToggles() {
    document.querySelectorAll('.password-toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            const input = toggle.previousElementSibling;
            const icon = toggle.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'ph ph-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'ph ph-eye';
            }
        });
    });
}

// Validation helpers
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return emailRegex.test(email) || phoneRegex.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

function checkPasswordStrength(password) {
    if (password.length < 6) return 'weak';
    if (password.length < 10) return 'medium';
    if (password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password)) return 'strong';
    return 'medium';
}

// Password strength indicator (for signup page)
const passwordInput = document.getElementById('password');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');

if (passwordInput && strengthFill) {
    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const strength = checkPasswordStrength(password);

        strengthFill.className = `strength-fill ${strength}`;

        if (strength === 'weak') {
            strengthText.textContent = 'Weak password - use at least 6 characters';
            strengthText.style.color = 'var(--color-error)';
        } else if (strength === 'medium') {
            strengthText.textContent = 'Medium strength - add uppercase and numbers';
            strengthText.style.color = 'var(--color-warning)';
        } else {
            strengthText.textContent = 'Strong password!';
            strengthText.style.color = 'var(--color-success)';
        }
    });
}

// Show error
function showError(inputId, message) {
    const errorElement = document.getElementById(`${inputId}Error`);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('visible');
    }
}

// Clear errors
function clearErrors() {
    document.querySelectorAll('.form-error').forEach(error => {
        error.classList.remove('visible');
    });
}

// Login form
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const submitBtn = document.getElementById('submitBtn');

        // Validation
        if (!validateEmail(email)) {
            showError('email', 'Please enter a valid email or phone number');
            return;
        }

        if (!validatePassword(password)) {
            showError('password', 'Password must be at least 6 characters');
            return;
        }

        // Loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        // Simulate API call (replace with real authentication)
        setTimeout(() => {
            const userData = { email, name: 'User' };
            const token = `token_${Date.now()}`;

            setAuthToken(token);
            setUserData(userData);

            // Redirect to home
            window.location.href = APP_CONFIG.ROUTES.HOME;
        }, 1000);
    });
}

// Signup form
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors();

        const fullname = document.getElementById('fullname').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const terms = document.getElementById('terms').checked;
        const submitBtn = document.getElementById('submitBtn');

        // Validation
        if (fullname.length < 2) {
            showError('name', 'Please enter your full name');
            return;
        }

        if (!validateEmail(email)) {
            showError('email', 'Please enter a valid email address');
            return;
        }

        if (!validatePassword(password)) {
            showError('password', 'Password must be at least 6 characters');
            return;
        }

        if (password !== confirmPassword) {
            showError('confirm', 'Passwords do not match');
            return;
        }

        if (!terms) {
            alert('Please accept the terms and conditions');
            return;
        }

        // Loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            const userData = { email, name: fullname };
            const token = `token_${Date.now()}`;

            setAuthToken(token);
            setUserData(userData);

            // Redirect to home
            window.location.href = APP_CONFIG.ROUTES.HOME;
        }, 1000);
    });
}

// Initialize
setupPasswordToggles();
