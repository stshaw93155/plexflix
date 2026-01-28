/**
 * PLEXFLIX - Profile Page Logic
 */

import { getActiveProfile, getMyList } from './storage.js';
import { settingsModal } from './components/SettingsModal.js';
// We don't need ContentCard import if we just create small images manually for the preview

document.addEventListener('DOMContentLoaded', () => {
    const profile = getActiveProfile();

    if (profile) {
        // 1. Hero
        const avatarEl = document.getElementById('heroAvatar');
        if (avatarEl) avatarEl.src = profile.avatar;

        document.getElementById('heroName').textContent = profile.name;
        document.getElementById('heroEmail').textContent = 'admin@plexflix.com'; // Mocked

        // 2. Stats (Mocked or calculated if we had history)
        document.getElementById('statMovies').textContent = "142";
        document.getElementById('statHours').textContent = "487";

        // 3. Social (Mocked)
        const friendCount = document.getElementById('friendCountDisplay');
        if (friendCount) {
            // Randomize slightly for "live" feel
            friendCount.textContent = "12";
        }

        // 4. My List Preview
        renderListPreview();
    }

    // Event Listeners
    document.getElementById('editProfileBtn')?.addEventListener('click', () => {
        settingsModal.open();
        // Switch to profile tab
        setTimeout(() => settingsModal.switchTab('profile'), 50);
    });

    document.getElementById('openSettingsBtn')?.addEventListener('click', () => {
        settingsModal.open();
    });

    document.getElementById('logoutTileBtn')?.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = 'landing.html';
        }
    });
});

function renderListPreview() {
    const myList = getMyList();
    const container = document.getElementById('listPreviewGrid');

    if (!container || myList.length === 0) return;

    container.innerHTML = ''; // Clear "empty" msg

    // Show top 6
    myList.slice(0, 6).forEach(item => {
        const img = document.createElement('img');
        img.className = 'mini-poster';
        img.src = `https://image.tmdb.org/t/p/w300${item.poster_path}`;
        img.alt = item.title || item.name;
        img.title = item.title || item.name;

        img.addEventListener('click', () => {
            window.location.href = `detail.html?id=${item.id}&type=${item.media_type}`;
        });

        container.appendChild(img);
    });
}
