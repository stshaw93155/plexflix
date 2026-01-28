/**
 * PLEXFLIX - Home Page Logic
 */

import { getTrending, getTopRatedMovies, getPopularMovies, getPopularTVShows, discoverMovies, discoverTVShows } from './api.js';
import { getContinueWatching } from './storage.js';
import { HeroSlider } from './components/HeroSlider.js';
import { ContentRow } from './components/ContentRow.js';
import { GenreExplorer } from './components/GenreExplorer.js'; // New Import
import { hoverCardController } from './components/HoverCard.js';
import { HOME_ROWS } from './config.js';

// Load hero slider
async function loadHeroSlider() {
    try {
        const trending = await getTrending('all', 'week', 1);
        const heroItems = trending.results.slice(0, 5);

        const slider = new HeroSlider(heroItems);
        const heroContainer = document.getElementById('heroSlider');
        heroContainer.innerHTML = '';
        heroContainer.appendChild(slider.render());
    } catch (error) {
        console.error('Failed to load hero slider:', error);
    }
}

// Load content rows
async function loadContentRows() {
    const container = document.getElementById('contentRows');
    if (!container) return;

    // Continue Watching
    const continueWatching = getContinueWatching();
    if (continueWatching.length > 0) {
        const row = new ContentRow({
            id: 'continue-watching',
            title: 'Continue Watching'
        });
        container.appendChild(row.render(continueWatching));
    }

    // Trending Only
    try {
        const trending = await getTrending('all', 'week', 1);
        const trendingItems = trending.results.slice(5);
        const row = new ContentRow({ id: 'trending', title: 'Trending Right Now' }); // Updated Title
        container.appendChild(row.render(trendingItems));
    } catch (error) {
        console.error('Failed to load trending:', error);
    }

    // --- GENRE EXPLORER (New Section) ---
    try {
        const genreExplorer = new GenreExplorer();
        container.appendChild(genreExplorer.render());
    } catch (e) {
        console.warn('Genre Explorer failed to load', e);
    }

    // Recommended For You (Simulated based on 'Action' for now or random)
    try {
        // Randomize a bit for "Personalization" feel
        const randomGenre = [28, 35, 18, 878][Math.floor(Math.random() * 4)];
        const recommended = await discoverMovies({ with_genres: randomGenre, sort_by: 'vote_average.desc', 'vote_count.gte': 500 }, 1);
        const row = new ContentRow({ id: 'recommended', title: 'Recommended For You' });
        container.appendChild(row.render(recommended.results.map(item => ({ ...item, media_type: 'movie' }))));
    } catch (error) {
        console.error('Failed to load recommended:', error);
    }

    // Hidden Gems (High rating, moderate popularity)
    try {
        const gems = await discoverMovies({
            sort_by: 'vote_average.desc',
            'vote_count.gte': 300,
            'vote_count.lte': 5000,
            'release_date.gte': '2020-01-01'
        }, 1);
        const row = new ContentRow({ id: 'hidden-gems', title: 'Hidden Gems' });
        container.appendChild(row.render(gems.results.map(item => ({ ...item, media_type: 'movie' }))));
    } catch (error) {
        console.error('Failed to load hidden gems:', error);
    }

    // Top Rated Movies
    try {
        const topRated = await getTopRatedMovies(1);
        const row = new ContentRow({ id: 'top-rated-movies', title: 'Critically Acclaimed Movies' });
        container.appendChild(row.render(topRated.results.map(item => ({ ...item, media_type: 'movie' }))));
    } catch (error) {
        console.error('Failed to load top rated movies:', error);
    }

    // Anime (Japanese Animation)
    try {
        const anime = await discoverTVShows({ with_genres: 16, with_original_language: 'ja', sort_by: 'popularity.desc' }, 1);
        const row = new ContentRow({ id: 'anime', title: 'Anime Series' });
        container.appendChild(row.render(anime.results.map(item => ({ ...item, media_type: 'tv' }))));
    } catch (error) {
        console.error('Failed to load anime:', error);
    }

    // Award Winners (Simulated High Rating + High User Count)
    try {
        const awardWinners = await discoverMovies({
            sort_by: 'vote_average.desc',
            'vote_count.gte': 8000, // Very popular & high rated
            'vote_average.gte': 8.0
        }, 1);
        const row = new ContentRow({ id: 'award-winners', title: 'Award Winners' });
        container.appendChild(row.render(awardWinners.results.map(item => ({ ...item, media_type: 'movie' }))));
    } catch (error) {
        console.error('Failed to load award winners:', error);
    }

    // Nominated (Popular & Critically acclaimed)
    try {
        const nominated = await discoverMovies({
            sort_by: 'revenue.desc', // Blockbusters often correlated with noms
            'vote_average.gte': 7.5,
            'vote_count.gte': 1000
        }, 1);
        const row = new ContentRow({ id: 'nominated', title: 'Award Nominated' });
        container.appendChild(row.render(nominated.results.map(item => ({ ...item, media_type: 'movie' }))));
    } catch (error) {
        console.error('Failed to load nominated:', error);
    }

    // Popular TV Shows
    try {
        const popularTV = await getPopularTVShows(1);
        const row = new ContentRow({ id: 'popular-tv', title: 'Popular TV Shows' });
        container.appendChild(row.render(popularTV.results.map(item => ({ ...item, media_type: 'tv' }))));
    } catch (error) {
        console.error('Failed to load popular TV shows:', error);
    }

    // Documentaries
    try {
        const docs = await discoverMovies({ with_genres: 99, sort_by: 'popularity.desc' }, 1);
        const row = new ContentRow({ id: 'documentaries', title: 'Documentaries' });
        container.appendChild(row.render(docs.results.map(item => ({ ...item, media_type: 'movie' }))));
    } catch (error) {
        console.error('Failed to load documentaries:', error);
    }

    // Sci-Fi & Fantasy
    try {
        const scifi = await discoverTVShows({ with_genres: 10765, sort_by: 'popularity.desc' }, 1);
        const row = new ContentRow({ id: 'scifi', title: 'Sci-Fi & Fantasy' });
        container.appendChild(row.render(scifi.results.map(item => ({ ...item, media_type: 'tv' }))));
    } catch (error) {
        console.error('Failed to load sci-fi shows:', error);
    }

    // --- MASSIVE EXPANSION (20+ New Sections) ---
    // Defined dynamically to keep code clean
    const ADDITIONAL_SECTIONS = [
        { title: "Adrenaline Rides", type: 'movie', params: { with_genres: '28,53', sort_by: 'popularity.desc' } }, // Action & Thriller
        { title: "Laugh Out Loud", type: 'movie', params: { with_genres: '35', sort_by: 'popularity.desc' } },
        { title: "Sci-Fi Spectacles", type: 'movie', params: { with_genres: '878', sort_by: 'revenue.desc' } },
        { title: "Dark & Gritty Crime", type: 'tv', params: { with_genres: '80,18', sort_by: 'popularity.desc' } },
        { title: "Magic & Myth", type: 'movie', params: { with_genres: '14,12', sort_by: 'popularity.desc' } },
        { title: "Screams & Nightmares", type: 'movie', params: { with_genres: '27', sort_by: 'popularity.desc' } },
        { title: "Love Stories", type: 'movie', params: { with_genres: '10749', sort_by: 'popularity.desc' } },
        { title: "Whodunit Mysteries", type: 'movie', params: { with_genres: '9648', sort_by: 'vote_average.desc', 'vote_count.gte': 500 } },
        { title: "Family Movie Night", type: 'movie', params: { with_genres: '10751,16', sort_by: 'popularity.desc' } },
        { title: "Epic Adventures", type: 'movie', params: { with_genres: '12', sort_by: 'revenue.desc' } },
        { title: "80s Nostalgia", type: 'movie', params: { 'primary_release_date.gte': '1980-01-01', 'primary_release_date.lte': '1989-12-31', sort_by: 'popularity.desc' } },
        { title: "90s Classics", type: 'movie', params: { 'primary_release_date.gte': '1990-01-01', 'primary_release_date.lte': '1999-12-31', sort_by: 'vote_average.desc', 'vote_count.gte': 1000 } },
        { title: "Mind Benders", type: 'movie', params: { with_genres: '18,9648,878', sort_by: 'popularity.desc' } }, // Drama, Mystery, SciFi
        { title: "True Stories", type: 'movie', params: { with_genres: '99,36', sort_by: 'popularity.desc' } }, // Doc & History
        { title: "Western Frontiers", type: 'movie', params: { with_genres: '37', sort_by: 'popularity.desc' } },
        { title: "Musical Journeys", type: 'movie', params: { with_genres: '10402', sort_by: 'popularity.desc' } },
        { title: "War Epics", type: 'movie', params: { with_genres: '10752', sort_by: 'vote_average.desc', 'vote_count.gte': 500 } },
        { title: "British Masterpieces", type: 'tv', params: { with_origin_country: 'GB', sort_by: 'popularity.desc' } },
        { title: "French Cinema", type: 'movie', params: { with_original_language: 'fr', sort_by: 'popularity.desc' } },
        { title: "Anime Hits", type: 'tv', params: { with_genres: '16', with_original_language: 'ja', sort_by: 'popularity.desc' } },
        { title: "Guilty Pleasures", type: 'movie', params: { 'vote_average.lte': '6.0', 'vote_count.gte': 1000, sort_by: 'popularity.desc' } }, // Popular but low rated
        { title: "Critically Acclaimed Dramas", type: 'movie', params: { with_genres: '18', 'vote_average.gte': '8.0', sort_by: 'vote_count.desc' } }
    ];

    // Lazy Loading Observer using IntersectionObserver
    // This allows the page to load INSTANTLY by rendering empty shells first
    const rowObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const rowElem = entry.target;
                const sectionIndex = rowElem.dataset.sectionIndex;
                const section = ADDITIONAL_SECTIONS[sectionIndex];

                if (section && !rowElem.classList.contains('loaded')) {
                    loadSectionData(rowElem, section);
                    rowElem.classList.add('loaded'); // Prevent double load
                    observer.unobserve(rowElem);
                }
            }
        });
    }, { rootMargin: '200px' }); // Load 200px before visual

    // 1. Render all Skeletons Instantly
    ADDITIONAL_SECTIONS.forEach((section, index) => {
        const row = new ContentRow({
            id: `section-${section.title.toLowerCase().replace(/\s+/g, '-')}`,
            title: section.title
        });

        // Render with EMPTY items (triggers Skeleton state in ContentRow)
        const rowNode = row.render([]);
        rowNode.dataset.sectionIndex = index;
        container.appendChild(rowNode);

        // Start watching
        rowObserver.observe(rowNode);
    });

    // Helper to fetch and populate
    async function loadSectionData(rowElem, section) {
        try {
            const fetchFn = section.type === 'movie' ? discoverMovies : discoverTVShows;
            const response = await fetchFn(section.params, 1);

            if (response.results && response.results.length > 0) {
                const items = response.results.map(item => ({
                    ...item,
                    media_type: section.type
                }));

                // Clear skeletons and inject real cards
                const scrollContainer = rowElem.querySelector('.row-scroll');
                if (scrollContainer) {
                    scrollContainer.innerHTML = ''; // Clear skeletons
                    const { ContentCard } = await import('./components/ContentCard.js');
                    const fragment = document.createDocumentFragment();

                    items.forEach(item => {
                        const card = new ContentCard(item);
                        fragment.appendChild(card.render());
                    });

                    scrollContainer.appendChild(fragment);

                    // Re-trigger scroll event for arrows
                    const evt = new Event('scroll');
                    scrollContainer.dispatchEvent(evt);
                }
            } else {
                // Remove if empty?
                rowElem.style.display = 'none';
            }
        } catch (err) {
            console.warn(`Lazy Load failed for ${section.title}`, err);
        }
    }

    // --- REGIONAL HITS (New Request) ---

    // Top 10 in India (Hindi)
    try {
        const hindiHits = await discoverMovies({
            with_original_language: 'hi',
            sort_by: 'popularity.desc',
            'vote_count.gte': 100 // Filter out noise 
        }, 1);
        const top10Hindi = hindiHits.results.slice(0, 10).map((item, index) => ({
            ...item,
            media_type: 'movie',
            rank: index + 1 // Trigger Top 10 Badge
        }));

        const row = new ContentRow({ id: 'top-hindi', title: 'Top 10 Movies in India Today' });
        container.appendChild(row.render(top10Hindi));
    } catch (e) {
        console.error('Failed to load Hindi hits:', e);
    }

    // Top 10 in US
    try {
        const usHits = await discoverMovies({
            region: 'US',
            sort_by: 'popularity.desc',
            'vote_count.gte': 500
        }, 1);
        const top10US = usHits.results.slice(0, 10).map((item, index) => ({
            ...item,
            media_type: 'movie',
            rank: index + 1
        }));

        const row = new ContentRow({ id: 'top-us', title: 'Top 10 Movies in the US Today' });
        container.appendChild(row.render(top10US));
    } catch (e) {
        console.error('Failed to load US hits:', e);
    }

    // Top 10 K-Dramas (Korean)
    try {
        const kDrama = await discoverTVShows({
            with_original_language: 'ko',
            sort_by: 'popularity.desc'
        }, 1);
        const top10Korean = kDrama.results.slice(0, 10).map((item, index) => ({
            ...item,
            media_type: 'tv',
            rank: index + 1
        }));

        const row = new ContentRow({ id: 'top-korean', title: 'Top 10 K-Dramas Today' });
        container.appendChild(row.render(top10Korean));
    } catch (e) {
        console.error('Failed to load K-Dramas:', e);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await loadHeroSlider();
    await loadContentRows();
});
