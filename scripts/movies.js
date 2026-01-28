/**
 * PLEXFLIX - Movies Browse Page Logic
 */

import { discoverMovies, getImageUrl, getTrending as getTrendingMovies } from './api.js';
import { GENRES } from './config.js';
import { ContentCard } from './components/ContentCard.js';
import { ContentRow } from './components/ContentRow.js';

// State
let currentPage = 1;
let currentFilters = {
    sort_by: 'popularity.desc',
    with_genres: '',
    primary_release_year: '',
    'vote_average.gte': 0
};
let totalPages = 1;
let isLoading = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    try {
        populateFilters();
        setupEventListeners(); // Ensure listeners are attached
    } catch (e) {
        console.error("Error initializing sidebar:", e);
    }
    loadMovies();
});

// Populate filter dropdowns
function populateFilters() {
    // Populate genres (Select & Chips)
    const genreFilter = document.getElementById('genreFilter');
    const genreTags = document.getElementById('genreTags');

    // Clear loading
    if (genreTags) genreTags.innerHTML = '';

    GENRES.movies.forEach(genre => {
        // Option for hidden select
        const option = document.createElement('option');
        option.value = genre.id;
        option.textContent = genre.name;
        genreFilter.appendChild(option);

        // Chip for UI
        if (genreTags) {
            const chip = document.createElement('div');
            chip.className = 'genre-chip';
            chip.textContent = genre.name;
            chip.dataset.id = genre.id;

            chip.addEventListener('click', () => {
                // Single select for now, can be multi-select later
                document.querySelectorAll('.genre-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                genreFilter.value = genre.id;
            });

            genreTags.appendChild(chip);
        }
    });

    // Populate years
    const yearFilter = document.getElementById('yearFilter');
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= 1950; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    }

    // Setup Accordions
    setupAccordions();
}

function setupAccordions() {
    const headers = document.querySelectorAll('.filter-section-header');
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const section = header.parentElement;
            section.classList.toggle('expanded');
        });
    });
}

// Setup event listeners
function setupEventListeners() {
    // Filter toggle for mobile
    const filterToggleBtn = document.getElementById('filterToggleBtn');
    const filtersSidebar = document.getElementById('filtersSidebar');

    filterToggleBtn.addEventListener('click', () => {
        filtersSidebar.classList.toggle('active');
    });

    // Rating slider
    const ratingFilter = document.getElementById('ratingFilter');
    const ratingValue = document.getElementById('ratingValue');

    ratingFilter.addEventListener('input', (e) => {
        ratingValue.textContent = e.target.value;
    });

    // Apply filters
    document.getElementById('applyFilters').addEventListener('click', applyFilters);

    // Clear filters
    document.getElementById('clearFilters').addEventListener('click', clearFilters);

    // Setup infinite scroll
    setupInfiniteScroll();
}

// Apply filters
function applyFilters() {
    currentFilters = {
        sort_by: document.getElementById('sortBy').value,
        with_genres: document.getElementById('genreFilter').value,
        primary_release_year: document.getElementById('yearFilter').value,
        'vote_average.gte': document.getElementById('ratingFilter').value
    };

    currentPage = 1;
    document.getElementById('contentGrid').innerHTML = '';
    loadMovies();

    // Hide sidebar on mobile after applying
    document.getElementById('filtersSidebar').classList.remove('active');
}

// Clear filters
function clearFilters() {
    document.getElementById('sortBy').value = 'popularity.desc';
    document.getElementById('genreFilter').value = '';
    document.getElementById('yearFilter').value = '';
    document.getElementById('ratingFilter').value = '0';
    document.getElementById('ratingValue').textContent = '0';

    applyFilters();
}

// Imports moved to top
// ... existing code ...

// ... existing code ...

// Load movies
async function loadMovies() {
    if (isLoading) return;

    isLoading = true;
    showLoading();

    try {
        // QUICK HUB LOGIC
        // Only show if on Page 1 and NO filters are active (Default view)
        const isDefaultView = currentPage === 1 &&
            currentFilters.sort_by === 'popularity.desc' &&
            !currentFilters.with_genres &&
            !currentFilters.first_air_date_year &&
            currentFilters['vote_average.gte'] === '0';

        const contentArea = document.querySelector('.content-area');
        let hubContainer = document.getElementById('movies-hub');

        if (isDefaultView) {
            if (!hubContainer) {
                hubContainer = document.createElement('div');
                hubContainer.id = 'movies-hub';
                // Insert before results info
                const resultsInfo = contentArea.querySelector('.results-info');
                contentArea.insertBefore(hubContainer, resultsInfo);
            }
            hubContainer.style.display = 'block';

            // Render Hub Content if empty
            if (hubContainer.innerHTML === '') {
                renderHubContent(hubContainer);
            }
        } else {
            // Hide hub when searching/filtering
            if (hubContainer) hubContainer.style.display = 'none';
        }

        const response = await discoverMovies(currentFilters, currentPage);
        totalPages = response.total_pages;

        renderMovies(response.results);
        updateResultsInfo(response.total_results);

    } catch (error) {
        console.error('Error loading movies:', error);
        document.getElementById('contentGrid').innerHTML = '<p class="error-message">Failed to load movies. Please try again.</p>';
        document.getElementById('resultsCount').textContent = 'Error loading content';
    } finally {
        isLoading = false;
        hideLoading();
    }
}

async function renderHubContent(container) {
    // 1. Continue Watching (Mocked)
    // We fetch some popular movies and pretend they are "Continue Watching"
    try {
        const trending = await getTrendingMovies();
        const continueWatchingItems = trending.results.slice(0, 8).map(m => ({ ...m, progress: Math.floor(Math.random() * 90) }));

        const row1 = new ContentRow({ title: 'Continue Watching', id: 'cw-movies' });
        container.appendChild(row1.render(continueWatchingItems));

        // 2. Watch History / Recommendations (Mocked Genre: Action)
        // We'll just fetch action movies or reuse trending
        // For speed, let's reuse trending slice 10-20
        const recItems = trending.results.slice(8, 18);
        const row2 = new ContentRow({ title: 'Because you watched "Sci-Fi"', id: 'rec-movies' });
        container.appendChild(row2.render(recItems));

    } catch (e) {
        console.warn('Hub load failed', e);
    }
}
// Render movies ... existing code ...

// Render movies
function renderMovies(movies) {
    const contentGrid = document.getElementById('contentGrid');

    if (currentPage === 1) {
        contentGrid.innerHTML = '';
    }

    if (movies.length === 0 && currentPage === 1) {
        contentGrid.innerHTML = '<p class="no-results">No movies found with these filters.</p>';
        return;
    }

    const fragment = document.createDocumentFragment();

    movies.forEach(movie => {
        // Explicitly disable Hover Card for browse grid
        const card = new ContentCard(movie, { enableHover: false });
        fragment.appendChild(card.render());
    });
    contentGrid.appendChild(fragment);
}

// Update results info
function updateResultsInfo(totalResults) {
    document.getElementById('resultsCount').textContent =
        `${totalResults.toLocaleString()} movies found`;
}

// Setup infinite scroll
function setupInfiniteScroll() {
    let scrollTimeout;

    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            // If already loading or no more pages, return
            if (isLoading || currentPage >= totalPages) return;

            // Check if at bottom (50px threshold)
            const scrollPosition = window.scrollY + window.innerHeight;
            const pageHeight = document.documentElement.scrollHeight;

            if (pageHeight - scrollPosition < 50) {
                currentPage++;
                loadMovies();
            }
        }, 100); // Debounce scroll events
    });
}

// Show loading
function showLoading() {
    if (currentPage === 1) {
        const contentGrid = document.getElementById('contentGrid');
        contentGrid.innerHTML = `
            ${Array(20).fill().map(() => `
                <div class="skeleton-card">
                    <div class="skeleton-image"></div>
                </div>
            `).join('')}
        `;
    }
}

// Hide loading
function hideLoading() {
    // Loading skeletons are replaced by actual content
}
