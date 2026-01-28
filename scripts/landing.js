/**
 * PLEXFLIX - Landing Page Logic
 */

import { getTrending, getPopularMovies, getTopRatedMovies, getImageUrl } from './api.js';

// Load preview content (locked)
async function loadPreviewContent() {
    try {
        // Trending
        const trending = await getTrending('movie', 'week', 1);
        renderPreviewRow('trendingRow', trending.results.slice(0, 10));

        // Popular
        const popular = await getPopularMovies(1);
        renderPreviewRow('popularRow', popular.results.slice(0, 10));

        // Top Rated
        const topRated = await getTopRatedMovies(1);
        renderPreviewRow('topRatedRow', topRated.results.slice(0, 10));
    } catch (error) {
        console.error('Failed to load preview content:', error);
    }
}

function renderPreviewRow(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = items.map(item => {
        const posterUrl = getImageUrl(item.poster_path, 'medium', 'poster');
        return `
      <div class="preview-card" onclick="showLoginPrompt()">
        <img src="${posterUrl}" alt="${item.title || item.name}" loading="lazy">
        <div class="preview-lock">
          <i class="ph ph-lock"></i>
          <p>Sign in to watch</p>
        </div>
      </div>
    `;
    }).join('');
}

function showLoginPrompt() {
    if (confirm('Sign in to access unlimited content. Would you like to sign in now?')) {
        window.location.href = 'login.html';
    }
}

// Scroll animations
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.feature-card, .content-row').forEach(el => {
        observer.observe(el);
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadPreviewContent();
    setupScrollAnimations();
});
