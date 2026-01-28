/**
 * PLEXFLIX - Edit Profile Logic
 */
import { getProfiles, addProfile, updateProfile, deleteProfile } from './storage.js';

const AVATARS = [
    'https://i.pravatar.cc/150?img=68', // Default
    'https://i.pravatar.cc/150?img=12',
    'https://i.pravatar.cc/150?img=59',
    'https://i.pravatar.cc/150?img=32',
    'https://i.pravatar.cc/150?img=11',
    'https://i.pravatar.cc/150?img=5',
    'https://i.pravatar.cc/150?img=3',
    'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png' // Classic
];

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const profileId = params.get('id');
    const mode = params.get('mode') || (profileId ? 'edit' : 'add');

    const pageTitle = document.getElementById('pageTitle');
    const nameInput = document.getElementById('profileName');
    const kidsToggle = document.getElementById('kidsToggle');
    const autoplayToggle = document.getElementById('autoplayToggle');
    const previewImg = document.getElementById('previewImg');
    const avatarPreview = document.getElementById('avatarPreview');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const deleteBtn = document.getElementById('deleteBtn');

    let currentAvatar = AVATARS[0];

    // Setup UI based on mode
    if (mode === 'add') {
        pageTitle.textContent = 'Add Profile';
        deleteBtn.style.display = 'none';
        previewImg.src = currentAvatar;
        autoplayToggle.checked = true; // Default
    } else if (profileId) {
        pageTitle.textContent = 'Edit Profile';
        const profiles = getProfiles();
        const profile = profiles.find(p => p.id === profileId);

        if (profile) {
            nameInput.value = profile.name;
            currentAvatar = profile.avatar;
            previewImg.src = currentAvatar;
            kidsToggle.checked = profile.isKids || false;
            autoplayToggle.checked = profile.settings?.autoplay ?? true;
        }
    }

    // Avatar Selection
    avatarPreview.addEventListener('click', openAvatarModal);

    function openAvatarModal() {
        const modal = document.getElementById('avatarModal');
        const grid = document.getElementById('avatarGrid');
        grid.innerHTML = AVATARS.map(url => `
            <img src="${url}" class="avatar-option" onclick="selectAvatar('${url}')">
        `).join('');

        // Add upload option placeholder
        // ...

        modal.classList.add('active');

        // Close on outside click
        modal.onclick = (e) => {
            if (e.target === modal) modal.classList.remove('active');
        }
    }

    window.selectAvatar = (url) => {
        currentAvatar = url;
        previewImg.src = url;
        document.getElementById('avatarModal').classList.remove('active');
    }

    // Save
    saveBtn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        if (!name) return alert('Please enter a name');

        const isKids = kidsToggle.checked;
        const settings = {
            autoplay: autoplayToggle.checked,
            quality: 'auto'
        };

        if (mode === 'add') {
            addProfile(name, currentAvatar, isKids);
            // We set settings manually for new profile if needed? 
            // The addProfile helper creates default settings, so we might need to update immediately if we want custom defaults
        } else {
            updateProfile(profileId, {
                name,
                avatar: currentAvatar,
                isKids,
                settings
            });
        }

        window.location.href = 'manage-profiles.html';
    });

    // Cancel
    cancelBtn.addEventListener('click', () => {
        window.location.href = 'manage-profiles.html';
    });

    // Delete
    deleteBtn.addEventListener('click', () => {
        if (confirm('Delete this profile? This cannot be undone.')) {
            deleteProfile(profileId);
            window.location.href = 'manage-profiles.html';
        }
    });
});
