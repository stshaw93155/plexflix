/**
 * PLEXFLIX - Search Page Logic
 */

import { searchMulti, searchMovies, searchTV, getImageUrl } from './api.js';
import { ContentCard } from './components/ContentCard.js';

const SECRET_CODES = {
    '9875': { name: 'True Crime', path: 'genres.html?genre=99' }, // Documentary
    '11559': { name: 'Stand-up Comedy', path: 'genres.html?genre=35' },
    '81466194': { name: '90-Minute Movies', path: 'genres.html' }, // Mock
    '8711': { name: 'Horror', path: 'genres.html?genre=27' },
    '6548': { name: 'Comedies', path: 'genres.html?genre=35' }
};

// State
let currentQuery = '';
let currentTab = 'all';
let searchTimeout = null;
let currentPage = 1;
let totalPages = 1;
let isLoading = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Get query from URL
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q');

    if (query) {
        document.getElementById('mainSearchInput').value = query;
        performSearch(query);
    }

    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Main search input
    const mainSearchInput = document.getElementById('mainSearchInput');
    mainSearchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();

        // Debounce search
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            if (query.length >= 2) {
                performSearch(query);
            } else if (query.length === 0) {
                showEmptyState('Start typing to search');
            }
        }, 300);
    });

    // Tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            switchTab(tab);
        });
    });

    // Setup infinite scroll
    setupInfiniteScroll();
}

// Switch tab
function switchTab(tab) {
    currentTab = tab;

    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // Re-search with current query
    if (currentQuery) {
        performSearch(currentQuery);
    }
}

// Perform search
async function performSearch(query) {
    currentQuery = query;
    currentPage = 1; // Reset to first page on new search

    if (isLoading) return;
    isLoading = true;

    showLoading();

    // Check for Secret Codes
    if (SECRET_CODES[query]) {
        const secret = SECRET_CODES[query];
        window.location.href = secret.path;
        return;
    }

    try {
        let results;

        if (currentTab === 'all') {
            results = await searchMulti(query, currentPage);
        } else if (currentTab === 'movies') {
            results = await searchMovies(query, currentPage);
        } else if (currentTab === 'tv') {
            results = await searchTV(query, currentPage);
        }

        totalPages = results.total_pages || 1;
        renderResults(results.results);
        updateResultsCount(results.total_results);

    } catch (error) {
        console.error('Search error:', error);
        showEmptyState('Failed to search. Please try again.');
    } finally {
        isLoading = false;
    }
}

// Render results
function renderResults(results) {
    const resultsGrid = document.getElementById('resultsGrid');
    const emptyState = document.getElementById('emptyState');

    if (!results || results.length === 0) {
        resultsGrid.style.display = 'none';
        emptyState.style.display = 'flex';
        document.getElementById('emptyMessage').textContent = `No results found for "${currentQuery}"`;
        return;
    }

    resultsGrid.style.display = 'grid';
    emptyState.style.display = 'none';

    if (currentPage === 1) {
        resultsGrid.innerHTML = ''; // Clear on first page
    }

    results.forEach(item => {
        const mediaType = item.media_type || currentTab;
        if (mediaType === 'person') return;

        // Use ContentCard for consistent Netflix rendering
        const cardItem = { ...item, media_type: mediaType === 'all' ? 'movie' : mediaType };
        const cardInstance = new ContentCard(cardItem);
        const cardNode = cardInstance.render();
        resultsGrid.appendChild(cardNode);
    });
}

// Update results count
function updateResultsCount(count) {
    const resultsCount = document.getElementById('resultsCount');
    resultsCount.textContent = `${count.toLocaleString()} results found`;
}

// Show loading
function showLoading() {
    const resultsGrid = document.getElementById('resultsGrid');
    resultsGrid.style.display = 'grid';
    resultsGrid.innerHTML = `
        ${Array(12).fill().map(() => `
            <div class="skeleton-card">
                <div class="skeleton-image"></div>
            </div>
        `).join('')}
    `;
}

// Show empty state
function showEmptyState(message) {
    const resultsGrid = document.getElementById('resultsGrid');
    const emptyState = document.getElementById('emptyState');

    resultsGrid.style.display = 'none';
    emptyState.style.display = 'flex';
    document.getElementById('emptyMessage').textContent = message;
    document.getElementById('resultsCount').textContent = '';
}

// Setup infinite scroll
function setupInfiniteScroll() {
    let scrollTimeout;

    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(async () => {
            // If already loading, no query, or no more pages, return
            if (isLoading || !currentQuery || currentPage >= totalPages) return;

            // Check if near bottom (300px threshold)
            const scrollPosition = window.scrollY + window.innerHeight;
            const pageHeight = document.documentElement.scrollHeight;

            if (pageHeight - scrollPosition < 300) {
                currentPage++;
                isLoading = true;

                try {
                    let results;

                    if (currentTab === 'all') {
                        results = await searchMulti(currentQuery, currentPage);
                    } else if (currentTab === 'movies') {
                        results = await searchMovies(currentQuery, currentPage);
                    } else if (currentTab === 'tv') {
                        results = await searchTV(currentQuery, currentPage);
                    }

                    renderResults(results.results);
                } catch (error) {
                    console.error('Error loading more results:', error);
                } finally {
                    isLoading = false;
                }
            }
        }, 100); // Debounce scroll events
    });
}
