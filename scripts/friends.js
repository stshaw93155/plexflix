/**
 * PLEXFLIX - Friends Page Logic
 */

import { socialEngine } from './social-engine.js';
import { MOCK_USERS } from './mock-users.js';

// DOM Elements
const tabs = document.querySelectorAll('.social-tab');
const tabContents = {
    friends: document.getElementById('friendsTab'),
    requests: document.getElementById('requestsTab'),
    search: document.getElementById('searchTab')
};
const lists = {
    online: document.getElementById('onlineFriendsList'),
    all: document.getElementById('allFriendsList'),
    requests: document.getElementById('requestsList'),
    search: document.getElementById('searchResults')
};
const userSearchInput = document.getElementById('userSearchInput');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    renderFriends();
    renderRequests();

    // Default search population
    renderSearchResults('');

    if (userSearchInput) {
        userSearchInput.addEventListener('input', (e) => {
            renderSearchResults(e.target.value);
        });
    }
});

// Tab Switching
function setupTabs() {
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active classes
            tabs.forEach(t => t.classList.remove('active'));
            Object.values(tabContents).forEach(c => c.style.display = 'none');

            // Add active class
            tab.classList.add('active');
            const target = tab.dataset.tab;
            tabContents[target].style.display = 'block';
        });
    });
}

// Render Functions
function createUserCard(user, type = 'friend') {
    const isOnline = user.online ? 'online' : 'offline';
    const verifiedBadge = user.isVerified ? '<i class="ph-fill ph-check-circle verified-badge"></i>' : '';

    let actionBtn = '';
    if (type === 'friend') {
        actionBtn = `
            <a href="watchparty.html?invite=${user.id}" class="btn-friend btn-primary-sm">
                <i class="ph ph-monitor-play"></i> Watch Party
            </a>
        `;
    } else if (type === 'request') {
        actionBtn = `
            <button class="btn-friend btn-primary-sm" onclick="window.acceptRequest('${user.id}')">
                Accept
            </button>
            <button class="btn-friend btn-secondary-sm">Decline</button>
        `;
    } else if (type === 'search') {
        // specific logic for search to check if already friends
        actionBtn = `
            <button class="btn-friend btn-secondary-sm" onclick="window.sendRequest('${user.id}')">
                <i class="ph ph-user-plus"></i> Add Friend
            </button>
        `;
    }

    return `
        <div class="friend-card">
            <div class="friend-avatar">
                <img src="${user.avatar}" alt="${user.name}">
                <div class="status-indicator ${isOnline}"></div>
            </div>
            <div class="friend-info">
                <div class="friend-name-row">
                    <span class="friend-name">${user.name}</span>
                    ${verifiedBadge}
                </div>
                <div class="friend-username">@${user.username}</div>
                <div class="friend-bio">${user.bio}</div>
                <div class="friend-actions">
                    ${actionBtn}
                </div>
            </div>
        </div>
    `;
}

function renderFriends() {
    const friends = socialEngine.getFriends();

    if (friends.length === 0) {
        lists.all.innerHTML = `
            <div class="empty-state">
                <i class="ph ph-users"></i>
                <p>No friends yet. Search for people to add!</p>
            </div>`;
        lists.online.innerHTML = '';
        return;
    }

    lists.all.innerHTML = friends.map(u => createUserCard(u, 'friend')).join('');
    lists.online.innerHTML = friends
        .filter(u => u.online)
        .map(u => createUserCard(u, 'friend'))
        .join('');
}

function renderRequests() {
    const requests = socialEngine.getFriendRequests();

    if (requests.length === 0) {
        lists.requests.innerHTML = `
            <div class="empty-state">
                <i class="ph ph-envelope-open"></i>
                <p>No pending friend requests.</p>
            </div>`;
        return;
    }

    lists.requests.innerHTML = requests.map(req => createUserCard(req.from, 'request')).join('');
}

function renderSearchResults(query) {
    const results = query ? socialEngine.searchUsers(query) : MOCK_USERS;
    // Exclude self and current friends/requests in a real app, but for mock display all
    lists.search.innerHTML = results.map(u => createUserCard(u, 'search')).join('');
}

// Global window functions for button clicks
window.acceptRequest = (userId) => {
    if (socialEngine.acceptFriendRequest(userId)) {
        renderRequests();
        renderFriends();
        // Update navbar count
        const badge = document.getElementById('friendRequestCount');
        if (badge) badge.textContent = socialEngine.getFriendRequests().length;
    }
};

window.sendRequest = (userId) => {
    const result = socialEngine.sendFriendRequest(userId);
    alert(result.message);
};
