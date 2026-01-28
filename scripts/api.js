/**
 * PLEXFLIX - TMDB API Integration Layer
 */

import { TMDB_CONFIG, API_ENDPOINTS, getApiKey } from './config.js';
import { getActiveProfile } from './storage.js';

async function fetchAPI(endpoint, params = {}) {
    const apiKey = getApiKey();
    if (!apiKey || apiKey === 'YOUR_TMDB_API_KEY_HERE') {
        throw new Error('TMDB API key not configured');
    }

    // Check for Kids Profile restrictions
    const profile = getActiveProfile();
    if (profile && profile.isKids) {
        // Apply restrictions for discover endpoints or general queries
        // Note: strict content filtering depends on API capabilities.
        // We enforce modest filtering for demo purposes.
        if (!params['certification_country']) params['certification_country'] = 'US';
        if (!params['certification.lte']) params['certification.lte'] = 'PG';

        // Exclude adult content explicitly
        params['include_adult'] = false;
    }

    const url = new URL(`${TMDB_CONFIG.BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', apiKey);
    Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
            url.searchParams.append(key, value);
        }
    });

    const response = await fetch(url);
    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    return await response.json();
}

export function getImageUrl(path, size = 'medium', type = 'backdrop') {
    if (!path) return null;
    const sizeMap = TMDB_CONFIG.IMAGE_SIZES[type];
    const selectedSize = sizeMap[size] || sizeMap.medium;
    return `${TMDB_CONFIG.IMAGE_BASE_URL}/${selectedSize}${path}`;
}

export async function getTrending(mediaType = 'all', timeWindow = 'week', page = 1) {
    return await fetchAPI(`/trending/${mediaType}/${timeWindow}`, { page });
}

export async function getPopularMovies(page = 1) {
    return await fetchAPI(API_ENDPOINTS.MOVIE_POPULAR, { page });
}

export async function getTopRatedMovies(page = 1) {
    return await fetchAPI(API_ENDPOINTS.MOVIE_TOP_RATED, { page });
}

export async function getPopularTVShows(page = 1) {
    return await fetchAPI(API_ENDPOINTS.TV_POPULAR, { page });
}

export async function getMovieDetails(movieId) {
    return await fetchAPI(`${API_ENDPOINTS.MOVIE_DETAILS}/${movieId}`, {
        append_to_response: 'videos,credits,similar,recommendations'
    });
}

export async function getTVShowDetails(tvId) {
    return await fetchAPI(`${API_ENDPOINTS.TV_DETAILS}/${tvId}`, {
        append_to_response: 'videos,credits,similar,recommendations'
    });
}

export async function searchMulti(query, page = 1) {
    if (!query?.trim()) return { results: [], total_pages: 0 };
    return await fetchAPI(API_ENDPOINTS.SEARCH_MULTI, { query, page });
}

export async function discoverMovies(filters = {}, page = 1) {
    return await fetchAPI(API_ENDPOINTS.DISCOVER_MOVIE, { page, ...filters });
}

export async function discoverTVShows(filters = {}, page = 1) {
    return await fetchAPI(API_ENDPOINTS.DISCOVER_TV, { page, ...filters });
}

export function getTrailerUrl(videos) {
    if (!videos?.results?.length) return null;
    const trailer = videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
    const teaser = videos.results.find(v => v.type === 'Teaser' && v.site === 'YouTube');
    const video = trailer || teaser;
    return video ? `https://www.youtube.com/embed/${video.key}?autoplay=1&mute=1&controls=0&loop=1` : null;
}

export function formatRuntime(minutes) {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
}

// Additional exports needed by detail page
export async function getMovieVideos(movieId) {
    return await fetchAPI(`${API_ENDPOINTS.MOVIE_VIDEOS}/${movieId}/videos`);
}

export async function getTVVideos(tvId) {
    return await fetchAPI(`${API_ENDPOINTS.TV_VIDEOS}/${tvId}/videos`);
}

export async function getMovieCredits(movieId) {
    return await fetchAPI(`${API_ENDPOINTS.MOVIE_CREDITS}/${movieId}/credits`);
}

export async function getTVCredits(tvId) {
    return await fetchAPI(`${API_ENDPOINTS.TV_CREDITS}/${tvId}/credits`);
}

export async function getSimilarMovies(movieId) {
    return await fetchAPI(`${API_ENDPOINTS.MOVIE_SIMILAR}/${movieId}/similar`);
}

export async function getSimilarTV(tvId) {
    return await fetchAPI(`${API_ENDPOINTS.TV_SIMILAR}/${tvId}/similar`);
}

// Additional exports for browse pages
export async function discoverTV(filters = {}, page = 1) {
    return await discoverTVShows(filters, page);
}

// Search exports
export async function searchMovies(query, page = 1) {
    if (!query?.trim()) return { results: [], total_pages: 0 };
    return await fetchAPI(API_ENDPOINTS.SEARCH_MOVIE, { query, page });
}

export async function searchTV(query, page = 1) {
    if (!query?.trim()) return { results: [], total_pages: 0 };
    return await fetchAPI(API_ENDPOINTS.SEARCH_TV, { query, page });
}

// Alias for consistency
export { getTVShowDetails as getTVDetails };
