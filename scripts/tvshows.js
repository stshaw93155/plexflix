/**
 * PLEXFLIX - TV Shows Browse Page Logic
 */

import { discoverTV, getImageUrl } from './api.js';
import { GENRES } from './config.js';
import { ContentCard } from './components/ContentCard.js';

// State
let currentPage = 1;
let currentFilters = {
    sort_by: 'popularity.desc',
    with_genres: '',
    first_air_date_year: '',
    'vote_average.gte': 0
};
let totalPages = 1;
let isLoading = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    try {
        populateFilters();
        setupEventListeners();
    } catch (e) {
        console.error("Error initializing sidebar:", e);
    }
    loadTVShows();
});

// Populate filter dropdowns
function populateFilters() {
    // Populate genres (Select & Chips)
    const genreFilter = document.getElementById('genreFilter');
    const genreTags = document.getElementById('genreTags');

    // Clear loading
    if (genreTags) genreTags.innerHTML = '';

    GENRES.tv.forEach(genre => {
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
        first_air_date_year: document.getElementById('yearFilter').value,
        'vote_average.gte': document.getElementById('ratingFilter').value
    };

    currentPage = 1;
    document.getElementById('contentGrid').innerHTML = '';
    loadTVShows();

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

// Load TV shows
async function loadTVShows() {
    if (isLoading) return;

    isLoading = true;
    showLoading();

    try {
        const response = await discoverTV(currentFilters, currentPage);
        totalPages = response.total_pages;

        renderTVShows(response.results);
        updateResultsInfo(response.total_results);

    } catch (error) {
        console.error('Error loading TV shows:', error);
        document.getElementById('contentGrid').innerHTML = '<p class="error-message">Failed to load TV shows. Please try again.</p>';
    } finally {
        isLoading = false;
        hideLoading();
    }
}

// Render TV shows
function renderTVShows(shows) {
    const contentGrid = document.getElementById('contentGrid');

    if (currentPage === 1) {
        contentGrid.innerHTML = '';
    }

    if (shows.length === 0 && currentPage === 1) {
        contentGrid.innerHTML = '<p class="no-results">No TV shows found with these filters.</p>';
        return;
    }

    // Using DocumentFragment for performance
    const fragment = document.createDocumentFragment();

    shows.forEach(show => {
        // Ensure media_type is set
        show.media_type = 'tv';

        // Disable Hover Card
        const card = new ContentCard(show, { enableHover: false });
        fragment.appendChild(card.render());
    });

    contentGrid.appendChild(fragment);
}

// Update results info
function updateResultsInfo(totalResults) {
    document.getElementById('resultsCount').textContent =
        `${totalResults.toLocaleString()} TV shows found`;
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
                loadTVShows();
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
