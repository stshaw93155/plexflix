/**
 * PLEXFLIX - Genres Page Logic
 */

import { discoverMovies, discoverTV, getImageUrl } from './api.js';
import { GENRES } from './config.js';



// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderGenres();
});

// Render genre cards
async function renderGenres() {
    await renderMovieGenres();
    await renderTVGenres();
}

// Fetch a representative image for a genre (randomized each time)
async function getGenreImage(genreId, type = 'movie') {
    try {
        const results = type === 'movie'
            ? await discoverMovies({ with_genres: genreId, sort_by: 'popularity.desc' })
            : await discoverTV({ with_genres: genreId, sort_by: 'popularity.desc' });

        if (results?.results?.length > 0) {
            // Randomly select from top 10 results for variety
            const maxIndex = Math.min(10, results.results.length);
            const randomIndex = Math.floor(Math.random() * maxIndex);
            const content = results.results[randomIndex];

            const imagePath = content.backdrop_path || content.poster_path;
            if (imagePath) {
                return getImageUrl(imagePath, 'w780');
            }
        }
    } catch (error) {
        console.error(`Error fetching image for genre ${genreId}:`, error);
    }
    return null;
}

// Render movie genres
async function renderMovieGenres() {
    const movieGenres = document.getElementById('movieGenres');
    movieGenres.innerHTML = '<div class="loading">Loading genres...</div>';

    // Shuffle array for randomness on top of layout
    const shuffledGenres = [...GENRES.movies].sort(() => Math.random() - 0.5);

    const genreCards = await Promise.all(
        shuffledGenres.map(async (genre) => {
            const imageUrl = await getGenreImage(genre.id, 'movie');
            const spanClass = getRandomSpanClass();

            return `
                <a href="browse-genre.html?id=${genre.id}&name=${encodeURIComponent(genre.name)}&type=movie" class="genre-card ${spanClass}" data-genre="${genre.id}" data-type="movie">
                    <div class="genre-background" style="background-image: url('${imageUrl || ''}');"></div>
                    <div class="genre-overlay"></div>
                    <div class="genre-content">
                        <h3>${genre.name}</h3>
                        <i class="ph-fill ph-arrow-right"></i>
                    </div>
                </a>
            `;
        })
    );

    movieGenres.innerHTML = genreCards.join('');
}

// Render TV show genres
async function renderTVGenres() {
    const tvGenres = document.getElementById('tvGenres');
    tvGenres.innerHTML = '<div class="loading">Loading genres...</div>';

    // Shuffle array
    const shuffledGenres = [...GENRES.tv].sort(() => Math.random() - 0.5);

    const genreCards = await Promise.all(
        shuffledGenres.map(async (genre) => {
            const imageUrl = await getGenreImage(genre.id, 'tv');
            const spanClass = getRandomSpanClass();

            return `
                <a href="browse-genre.html?id=${genre.id}&name=${encodeURIComponent(genre.name)}&type=tv" class="genre-card ${spanClass}" data-genre="${genre.id}" data-type="tv">
                    <div class="genre-background" style="background-image: url('${imageUrl || ''}');"></div>
                    <div class="genre-overlay"></div>
                    <div class="genre-content">
                        <h3>${genre.name}</h3>
                        <i class="ph-fill ph-arrow-right"></i>
                    </div>
                </a>
            `;
        })
    );

    tvGenres.innerHTML = genreCards.join('');
}

// Helper to get random span class for Bento Effect
function getRandomSpanClass() {
    const rand = Math.random();

    // Distribution:
    // 60% Normal (1x1)
    // 15% Wide (2x1)
    // 15% Tall (1x2)
    // 10% Big (2x2)

    if (rand < 0.60) return ''; // Normal
    if (rand < 0.75) return 'span-2x1'; // Wide
    if (rand < 0.90) return 'span-1x2'; // Tall
    return 'span-2x2'; // Big
}
