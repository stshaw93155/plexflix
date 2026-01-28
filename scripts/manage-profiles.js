/**
 * PLEXFLIX - Manage Profiles Logic
 */
import { getProfiles, setActiveProfile, addProfile, initializeProfiles, getUserData } from './storage.js';

document.addEventListener('DOMContentLoaded', () => {
    // Ensure profiles exist
    const userData = getUserData();
    if (userData) {
        initializeProfiles(userData);
    }

    renderProfiles();
    setupEventListeners();
});

let isManageMode = false;

function renderProfiles() {
    const grid = document.getElementById('profilesGrid');
    const profiles = getProfiles();

    grid.innerHTML = profiles.map(profile => `
        <div class="profile-card" data-id="${profile.id}">
            <div class="profile-avatar-wrapper">
                <img src="${profile.avatar}" alt="${profile.name}">
                <div class="edit-overlay">
                    <i class="ph ph-pencil-simple edit-icon"></i>
                </div>
            </div>
            <span class="profile-name">${profile.name}</span>
        </div>
    `).join('');

    // Add "Add Profile" button if less than 5
    if (profiles.length < 5) {
        const addBtn = document.createElement('div');
        addBtn.className = 'profile-card';
        addBtn.innerHTML = `
            <div class="add-profile-btn">
                <i class="ph ph-plus-circle"></i>
            </div>
            <span class="profile-name">Add Profile</span>
        `;
        addBtn.addEventListener('click', () => {
            window.location.href = 'edit-profile.html?mode=add';
        });
        grid.appendChild(addBtn);
    }

    // Re-attach card events
    document.querySelectorAll('.profile-card[data-id]').forEach(card => {
        card.addEventListener('click', () => {
            const id = card.dataset.id;
            if (isManageMode) {
                window.location.href = `edit-profile.html?id=${id}`;
            } else {
                setActiveProfile(id);
                window.location.href = 'home.html';
            }
        });
    });
}

function setupEventListeners() {
    const manageBtn = document.getElementById('manageBtn');
    manageBtn.addEventListener('click', () => {
        isManageMode = !isManageMode;
        manageBtn.textContent = isManageMode ? 'Done' : 'Manage Profiles';
        manageBtn.style.background = isManageMode ? 'white' : 'transparent';
        manageBtn.style.color = isManageMode ? 'black' : '#808080';

        document.querySelector('.profiles-grid').classList.toggle('manage-mode');
    });
}
