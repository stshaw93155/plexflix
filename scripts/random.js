/**
 * PLEXFLIX - Random Movie Suggestion Page
 */

import { getImageUrl, discoverMovies } from './api.js';
import { GENRES, APP_CONFIG } from './config.js';
import { addToMyList, isInMyList, isAuthenticated } from './storage.js';

// State
let currentMovie = null;

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication - redirect if not logged in
    if (!isAuthenticated()) {
        window.location.href = APP_CONFIG.ROUTES.LANDING;
        return;
    }

    // Populate dropdowns
    populateGenres();
    populateYears();

    // Setup event listeners
    setupEventListeners();
});

// Populate genre dropdown
function populateGenres() {
    const genreSelect = document.getElementById('genre-select');

    GENRES.movies.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre.id;
        option.textContent = genre.name;
        genreSelect.appendChild(option);
    });
}

// Populate year dropdown
function populateYears() {
    const yearSelect = document.getElementById('year-select');
    const currentYear = new Date().getFullYear();

    // Add years from current year down to 1950
    for (let year = currentYear; year >= 1950; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Rating slider
    const ratingSlider = document.getElementById('rating-slider');
    const ratingValue = document.getElementById('rating-value');

    ratingSlider.addEventListener('input', (e) => {
        ratingValue.textContent = e.target.value;
    });

    // Form submission
    const form = document.getElementById('random-form');
    form.addEventListener('submit', handleFormSubmit);

    // Restart button
    const restartBtn = document.getElementById('restart-btn');
    restartBtn.addEventListener('click', handleRestart);

    // Result action buttons
    const playBtn = document.getElementById('play-btn');
    const addListBtn = document.getElementById('add-list-btn');

    playBtn.addEventListener('click', handlePlay);
    addListBtn.addEventListener('click', handleAddToList);
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();

    // Get form data
    const formData = new FormData(e.target);
    const filters = {
        with_genres: formData.get('genre') || undefined,
        certification: formData.get('certification') || undefined,
        primary_release_year: formData.get('year') || undefined,
        'vote_average.gte': formData.get('rating') || 0,
        'vote_count.gte': 100, // Ensure movie has enough votes
        sort_by: 'popularity.desc'
    };

    // Hide form, show shuffle
    showSection('shuffle');

    try {
        // Get random movie
        const movie = await getRandomMovieWithFilters(filters);

        if (!movie) {
            alert('No movies found with those filters. Try adjusting your preferences.');
            showSection('filter');
            return;
        }

        currentMovie = movie;

        // Wait for shuffle animation (2.5 seconds)
        await new Promise(resolve => setTimeout(resolve, 2500));

        // Show result
        displayResult(movie);
        showSection('result');

    } catch (error) {
        console.error('Error getting random movie:', error);
        alert('Failed to get movie suggestion. Please try again.');
        showSection('filter');
    }
}

// Get random movie with filters
async function getRandomMovieWithFilters(filters) {
    // Fetch random page (1-5) to get variety
    const randomPage = Math.floor(Math.random() * 5) + 1;

    const response = await discoverMovies(filters, randomPage);

    if (!response.results || response.results.length === 0) {
        return null;
    }

    // Pick random movie from results
    const randomIndex = Math.floor(Math.random() * response.results.length);
    return response.results[randomIndex];
}

// Display result
function displayResult(movie) {
    const { title, poster_path, overview, vote_average, release_date, genre_ids } = movie;

    // Set poster
    const resultImage = document.getElementById('result-image');
    resultImage.src = getImageUrl(poster_path, 'large', 'poster');
    resultImage.alt = title;

    // Set title
    document.getElementById('result-title').textContent = title;

    // Set meta info
    const metaContainer = document.getElementById('result-meta');
    metaContainer.innerHTML = `
        <span>
            <i class="ph-fill ph-star"></i>
            ${vote_average ? vote_average.toFixed(1) : 'N/A'}
        </span>
        <span>
            <i class="ph ph-calendar"></i>
            ${release_date ? new Date(release_date).getFullYear() : 'Unknown'}
        </span>
        <span>
            <i class="ph ph-film-slate"></i>
            ${getGenreNames(genre_ids).join(', ')}
        </span>
    `;

    // Set overview
    document.getElementById('result-overview').textContent = overview || 'No description available.';

    // Update add to list button
    const addListBtn = document.getElementById('add-list-btn');
    const inList = isInMyList(movie.id, 'movie');

    if (inList) {
        addListBtn.innerHTML = '<i class="ph ph-check"></i> In My List';
        addListBtn.classList.add('in-list');
    } else {
        addListBtn.innerHTML = '<i class="ph ph-plus"></i> Add to My List';
        addListBtn.classList.remove('in-list');
    }
}

// Get genre names from IDs
function getGenreNames(genreIds) {
    if (!genreIds || genreIds.length === 0) return ['Unknown'];

    return genreIds
        .map(id => GENRES.movies.find(g => g.id === id)?.name)
        .filter(Boolean)
        .slice(0, 3); // Limit to 3 genres
}

// Handle play button
function handlePlay() {
    if (!currentMovie) return;

    // Navigate to detail page
    window.location.href = `detail.html?type=movie&id=${currentMovie.id}&autoplay=true`;
}

// Handle add to list button
function handleAddToList() {
    if (!currentMovie) return;

    const addListBtn = document.getElementById('add-list-btn');
    const inList = isInMyList(currentMovie.id, 'movie');

    if (!inList) {
        addToMyList({ ...currentMovie, media_type: 'movie' });
        addListBtn.innerHTML = '<i class="ph ph-check"></i> In My List';
        addListBtn.classList.add('in-list');

        // Show snackbar (if available)
        showSnackbar(`${currentMovie.title} added to your list`);
    }
}

// Handle restart
function handleRestart() {
    currentMovie = null;

    // Reset form
    document.getElementById('random-form').reset();
    document.getElementById('rating-value').textContent = '0';

    // Show filter section
    showSection('filter');
}

// Show section helper
function showSection(sectionName) {
    const sections = {
        filter: document.getElementById('filter-section'),
        shuffle: document.getElementById('shuffle-section'),
        result: document.getElementById('result-section')
    };

    // Hide all sections
    Object.values(sections).forEach(section => section.classList.add('hidden'));

    // Show target section
    if (sections[sectionName]) {
        sections[sectionName].classList.remove('hidden');

        // If showing shuffle, start animation
        if (sectionName === 'shuffle') {
            startShuffleAnimation();
        }
    }
}

// Start shuffle animation
async function startShuffleAnimation() {
    const shuffleGrid = document.getElementById('shuffle-grid');
    shuffleGrid.innerHTML = '';

    try {
        // Get random popular movies for shuffle animation
        const response = await discoverMovies({ sort_by: 'popularity.desc' }, 1);
        const movies = response.results.slice(0, 24); // Get first 24 movies

        // Create poster grid
        movies.forEach(movie => {
            const img = document.createElement('img');
            img.src = getImageUrl(movie.poster_path, 'small', 'poster');
            img.alt = movie.title;

            // Random animation delay for stagger effect
            img.style.animationDelay = `${Math.random() * 0.3}s`;

            shuffleGrid.appendChild(img);
        });

        // Cycle through posters rapidly
        const images = shuffleGrid.querySelectorAll('img');
        let cycleCount = 0;
        const maxCycles = 10;

        const cycleInterval = setInterval(() => {
            // Randomly swap images
            const randomIndices = Array.from({ length: 6 }, () =>
                Math.floor(Math.random() * images.length)
            );

            randomIndices.forEach(index => {
                const randomMovie = movies[Math.floor(Math.random() * movies.length)];
                images[index].src = getImageUrl(randomMovie.poster_path, 'small', 'poster');
                images[index].alt = randomMovie.title;
            });

            cycleCount++;
            if (cycleCount >= maxCycles) {
                clearInterval(cycleInterval);
            }
        }, 200); // Swap every 200ms

    } catch (error) {
        console.error('Error loading shuffle animation:', error);
    }
}

// Show snackbar notification
function showSnackbar(message) {
    // Check if snackbar utility exists
    if (typeof window.showSnackbar === 'function') {
        window.showSnackbar(message);
    }
}
