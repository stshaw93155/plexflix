/**
 * PLEXFLIX - My List Page Logic
 */

import { getMyList } from './storage.js';
import { ContentCard } from './components/ContentCard.js';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadMyList();
});

// Load and render my list
function loadMyList() {
    const myList = getMyList();
    const contentGrid = document.getElementById('contentGrid');
    const emptyState = document.getElementById('emptyState');
    const itemCount = document.getElementById('itemCount');

    if (!myList || myList.length === 0) {
        contentGrid.style.display = 'none';
        emptyState.style.display = 'flex';
        itemCount.textContent = '0 titles';
        return;
    }

    contentGrid.style.display = 'grid';
    emptyState.style.display = 'none';
    itemCount.textContent = `${myList.length} title${myList.length !== 1 ? 's' : ''}`;

    renderItems(myList);
}

// Render items
function renderItems(items) {
    const contentGrid = document.getElementById('contentGrid');
    contentGrid.innerHTML = ''; // Clear existing

    items.forEach(item => {
        // Ensure media_type is present for ContentCard
        const cardItem = { ...item, media_type: item.media_type || 'movie' };
        const card = new ContentCard(cardItem);
        contentGrid.appendChild(card.render());
    });
}

