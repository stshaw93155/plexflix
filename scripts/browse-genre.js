/**
 * PLEXFLIX - Dedicated Genre Browser Logic
 */

import { discoverMovies, discoverTV } from './api.js';
import { ContentCard } from './components/ContentCard.js';

let currentPage = 1;
let totalPages = 1;
let isLoading = false;
let currentGenreId = null;
let currentGenreName = '';
let currentType = 'movie'; // 'movie' or 'tv'

document.addEventListener('DOMContentLoaded', () => {
    // Parse Params
    const urlParams = new URLSearchParams(window.location.search);
    currentGenreId = urlParams.get('id');
    currentGenreName = urlParams.get('name') || 'Genre';
    currentType = urlParams.get('type') || 'movie';

    if (!currentGenreId) {
        window.location.href = 'genres.html';
        return;
    }

    // Set Header
    document.title = `${currentGenreName} - PLEXFLIX`;
    const icon = currentType === 'movie' ? 'ph-film-reel' : 'ph-television';
    document.getElementById('genreTitle').innerHTML = `<i class="ph-fill ${icon}"></i> ${currentGenreName}`;

    // Load Initial
    loadContent();

    // Setup Infinite Scroll
    window.addEventListener('scroll', handleScroll);
});

async function loadContent() {
    if (isLoading) return;
    isLoading = true;

    try {
        const filters = {
            with_genres: currentGenreId,
            sort_by: 'popularity.desc'
        };

        let response;
        if (currentType === 'movie') {
            response = await discoverMovies(filters, currentPage);
        } else {
            response = await discoverTV(filters, currentPage);
        }

        totalPages = response.total_pages;

        if (currentPage === 1) {
            document.getElementById('contentGrid').innerHTML = '';
            document.getElementById('resultsCount').textContent = `${response.total_results.toLocaleString()} titles found`;
        }

        renderGrid(response.results);

    } catch (error) {
        console.error('Genre Load Error:', error);
        if (currentPage === 1) {
            document.getElementById('contentGrid').innerHTML = '<p class="error-msg">Failed to load content.</p>';
        }
    } finally {
        isLoading = false;
    }
}

function renderGrid(items) {
    const grid = document.getElementById('contentGrid');
    const fragment = document.createDocumentFragment();

    items.forEach(item => {
        // Ensure consistent properties
        item.media_type = currentType === 'movie' ? 'movie' : 'tv';

        // Standard Grid (No Bento)
        // DISABLE HOVER as requested previously
        const card = new ContentCard(item, {
            enableHover: false,
            size: 'poster'
        });

        fragment.appendChild(card.render());
    });

    grid.appendChild(fragment);
}

function handleScroll() {
    if (isLoading || currentPage >= totalPages) return;

    const scrollPos = window.scrollY + window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    if (docHeight - scrollPos < 400) {
        currentPage++;
        loadContent();
    }
}
