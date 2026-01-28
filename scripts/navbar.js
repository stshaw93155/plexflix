/**
 * PLEXFLIX - Navbar Component Logic
 */

import { isAuthenticated, getActiveProfile } from './storage.js';
import { APP_CONFIG } from './config.js';
import { socialEngine } from './social-engine.js';
import './components/Footer.js'; // Auto-inits Footer

// Redirect to landing if not authenticated
if (!isAuthenticated() && !window.location.pathname.includes('landing') &&
    !window.location.pathname.includes('login') && !window.location.pathname.includes('signup')) {
    window.location.href = APP_CONFIG.ROUTES.LANDING;
}

// Update Active Profile in Navbar
function updateNavbarProfile() {
    const profile = getActiveProfile();
    if (profile) {
        const avatarImg = document.querySelector('.profile-avatar img');
        if (avatarImg) avatarImg.src = profile.avatar;
        else {
            // If it was just an icon before, replace with img
            const avatarBtn = document.querySelector('.profile-avatar');
            if (avatarBtn) avatarBtn.innerHTML = `<img src="${profile.avatar}" alt="${profile.name}">`;
        }
    }
}
document.addEventListener('DOMContentLoaded', updateNavbarProfile);
document.addEventListener('profileChanged', updateNavbarProfile); // Listen for switches

const navbar = document.getElementById('navbar');
const searchContainer = document.getElementById('searchContainer');
const searchToggle = document.getElementById('searchToggle');
const searchInput = document.getElementById('searchInput');
const mobileToggle = document.getElementById('mobileToggle');
const navMenu = document.getElementById('navMenu');
const profileDropdown = document.getElementById('profileDropdown');
const logoutBtn = document.getElementById('logoutBtn');

// Scroll behavior
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
});

// Search toggle
if (searchToggle && searchContainer) {
    searchToggle.addEventListener('click', () => {
        searchContainer.classList.toggle('active');
        if (searchContainer.classList.contains('active')) {
            searchInput.focus();
        }
    });

    // Close search on outside click
    document.addEventListener('click', (e) => {
        if (!searchContainer.contains(e.target)) {
            searchContainer.classList.remove('active');
        }
    });

    // Search on enter
    searchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && searchInput.value.trim()) {
            window.location.href = `search.html?q=${encodeURIComponent(searchInput.value.trim())}`;
        }
    });
}

// Mobile menu toggle
if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        const icon = mobileToggle.querySelector('i');
        icon.className = navMenu.classList.contains('active') ? 'ph ph-x' : 'ph ph-list';
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
            navMenu.classList.remove('active');
            const icon = mobileToggle.querySelector('i');
            icon.className = 'ph ph-list';
        }
    });
}

// Profile dropdown
if (profileDropdown) {
    const avatar = profileDropdown.querySelector('.profile-avatar');
    avatar?.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
        if (!profileDropdown.contains(e.target)) {
            profileDropdown.classList.remove('active');
        }
    });

    // Inject Settings Option dynamically (to apply to all pages)
    const dropdownMenu = profileDropdown.querySelector('.dropdown-menu');
    if (dropdownMenu) {
        // Check if already exists
        if (!dropdownMenu.querySelector('.settings-link')) {
            const settingsLink = document.createElement('a');
            settingsLink.href = '#';
            settingsLink.className = 'settings-link';
            settingsLink.innerHTML = '<i class="ph ph-gear"></i> Settings';

            // Insert before Logout (last child usually)
            // Or just append if simple
            // Let's insert before the last child (Logout button)
            const logout = dropdownMenu.querySelector('button'); // Assuming logout is a button
            if (logout) {
                dropdownMenu.insertBefore(settingsLink, logout);
            } else {
                dropdownMenu.appendChild(settingsLink);
            }

            // Bind Event
            settingsLink.addEventListener('click', (e) => {
                e.preventDefault();
                import('./components/SettingsModal.js').then(({ settingsModal }) => {
                    settingsModal.open();
                    profileDropdown.classList.remove('active');
                });
            });
        }
    }
}

// Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = APP_CONFIG.ROUTES.LANDING;
    });
}

// Notification Toggle
const notificationsBtn = document.getElementById('notificationsBtn');
if (notificationsBtn) {
    // Create dropdown if not exists (for now just a simple toggle or alert if no UI)
    // For this fix, let's just make it interactive. 
    // Ideally we would add a dropdown div in the HTML, but for now let's use the existing structure if any, or mock it.

    // We'll create a simple dropdown dynamically if it doesn't exist
    let notifDropdown = document.getElementById('notificationDropdown');
    if (!notifDropdown) {
        notifDropdown = document.createElement('div');
        notifDropdown.id = 'notificationDropdown';
        notifDropdown.className = 'dropdown-menu notifications-dropdown'; // Reuse dropdown styling
        notifDropdown.innerHTML = '<div style="padding:1rem; color:#999;">No new notifications</div>';
        notificationsBtn.parentNode.appendChild(notifDropdown);
        // Ensure parent has relative positioning
        notificationsBtn.parentNode.style.position = 'relative';

        // Add basic styles for this dynamic dropdown if needed, 
        // but .dropdown-menu class from navbar.css should handle most
        notifDropdown.style.right = '0';
        notifDropdown.style.left = 'auto';
        notifDropdown.style.width = '300px';
    }

    notificationsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('active');
        // Mark read logic could go here
        socialEngine.markNotificationsRead();
        updateSocialCounts();
    });

    document.addEventListener('click', (e) => {
        if (!notificationsBtn.contains(e.target) && !notifDropdown.contains(e.target)) {
            notifDropdown.classList.remove('active');
        }
    });
}

// Set active menu item based on current page
const currentPage = window.location.pathname.split('/').pop() || 'home.html';
document.querySelectorAll('.navbar-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
        link.classList.add('active');
    } else {
        link.classList.remove('active');
    }
});

// Social updates
function updateSocialCounts() {
    const requestCount = socialEngine.getFriendRequests().length;
    const notifCount = socialEngine.getUnreadNotificationsCount();

    const friendBadge = document.getElementById('friendRequestCount');
    const notifBadge = document.getElementById('notificationCount');

    if (friendBadge) {
        friendBadge.textContent = requestCount;
        friendBadge.style.display = requestCount > 0 ? 'flex' : 'none';
    }

    if (notifBadge) {
        notifBadge.textContent = notifCount;
        notifBadge.style.display = notifCount > 0 ? 'flex' : 'none';
    }
}

// Update on load and periodically
updateSocialCounts();
setInterval(updateSocialCounts, 5000);
