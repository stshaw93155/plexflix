/**
 * PLEXFLIX - Detail Page Logic
 */

import { getImageUrl, getMovieDetails, getTVDetails, getMovieVideos, getTVVideos, getMovieCredits, getTVCredits, getSimilarMovies, getSimilarTV } from './api.js';
import { addToMyList, removeFromMyList, isInMyList } from './storage.js';
import { ContentCard } from './components/ContentCard.js';
import { GENRES } from './config.js';
import { showToast } from './components/Toast.js';

// Get URL parameters
const urlParams = new URLSearchParams(window.location.search);
const mediaType = urlParams.get('type'); // 'movie' or 'tv'
const mediaId = urlParams.get('id');
const autoplay = urlParams.get('autoplay') === 'true';

// State
let currentMedia = null;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    if (!mediaType || !mediaId) {
        alert('Invalid media details');
        window.location.href = 'home.html';
        return;
    }

    await loadMediaDetails();
    setupStatsForNerds();
});

// Load media details
async function loadMediaDetails() {
    showLoading(true);

    try {
        // Fetch main details
        currentMedia = mediaType === 'movie'
            ? await getMovieDetails(mediaId)
            : await getTVDetails(mediaId);

        // Render hero section
        renderHero();

        // Fetch and render videos (trailers)
        const videos = mediaType === 'movie'
            ? await getMovieVideos(mediaId)
            : await getTVVideos(mediaId);
        renderTrailer(videos);

        // Fetch and render cast
        const credits = mediaType === 'movie'
            ? await getMovieCredits(mediaId)
            : await getTVCredits(mediaId);
        renderCast(credits);

        // Fetch and render similar content
        const similar = mediaType === 'movie'
            ? await getSimilarMovies(mediaId)
            : await getSimilarTV(mediaId);
        renderSimilar(similar);

        showLoading(false);

    } catch (error) {
        console.error('Error loading media details:', error);
        showLoading(false);
        alert('Failed to load details. Please try again.');
        window.location.href = 'home.html';
    }
}

// Render hero section
function renderHero() {
    const { title, name, backdrop_path, poster_path, overview, vote_average, release_date, first_air_date, genres, runtime, number_of_seasons, number_of_episodes } = currentMedia;

    const displayTitle = title || name;
    const displayDate = release_date || first_air_date;
    const year = displayDate ? new Date(displayDate).getFullYear() : 'N/A';

    // Set backdrop
    const backdropImg = document.getElementById('backdropImage');
    backdropImg.src = getImageUrl(backdrop_path, 'large', 'backdrop');
    backdropImg.alt = displayTitle;

    // Set poster
    const posterImg = document.getElementById('posterImage');
    posterImg.src = getImageUrl(poster_path, 'large', 'poster');
    posterImg.alt = displayTitle;

    // Set title
    document.getElementById('title').textContent = displayTitle;

    // Set meta info
    const metaInfo = document.getElementById('metaInfo');
    let metaHTML = `
        <span class="meta-item">
            <i class="ph-fill ph-star"></i>
            ${vote_average ? vote_average.toFixed(1) : 'N/A'}
        </span>
        <span class="meta-item">
            <i class="ph ph-calendar"></i>
            ${year}
        </span>
    `;

    if (runtime) {
        const hours = Math.floor(runtime / 60);
        const minutes = runtime % 60;
        metaHTML += `
            <span class="meta-item">
                <i class="ph ph-clock"></i>
                ${hours}h ${minutes}m
            </span>
        `;
    } else if (number_of_seasons) {
        metaHTML += `
            <span class="meta-item">
                <i class="ph ph-television"></i>
                ${number_of_seasons} Season${number_of_seasons !== 1 ? 's' : ''}
            </span>
        `;
    }

    if (genres && genres.length > 0) {
        const genreNames = genres.map(g => g.name).slice(0, 3).join(', ');
        metaHTML += `
            <span class="meta-item">
                <i class="ph ph-film-slate"></i>
                ${genreNames}
            </span>
        `;
    }

    metaInfo.innerHTML = metaHTML;

    // Set overview
    document.getElementById('overview').textContent = overview || 'No description available.';

    // Set up action buttons
    setupActionButtons();
}

// Setup action buttons
function setupActionButtons() {
    const playBtn = document.getElementById('playBtn');
    const addListBtn = document.getElementById('addListBtn');

    // Play button
    playBtn.addEventListener('click', () => {
        openVideoModal();
    });

    // Helper to open modal
    function openVideoModal() {
        const modal = document.getElementById('videoModal');
        const player = document.getElementById('videoPlayer');
        const trailerSection = document.getElementById('trailerSection');
        const existingIframe = trailerSection?.querySelector('iframe');
        let trailerSrc = '';

        if (existingIframe) {
            trailerSrc = existingIframe.src;
        }

        player.src = trailerSrc;
        modal.classList.add('active');

        // Close handlers
        document.getElementById('closeModal').onclick = () => {
            modal.classList.remove('active');
            player.src = '';
        };

        // Source switching (Popcornflix or Trailer)
        document.querySelectorAll('.source-btn').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.source-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const source = btn.dataset.source;
                if (source === 'trailer') {
                    player.src = trailerSrc;
                } else if (source === 'popcornflix') {
                    const title = currentMedia.title || currentMedia.name;
                    window.open(`https://www.popcornflix.com/search/${encodeURIComponent(title)}`, '_blank');
                }
            };
        });
    }

    // Add to list button
    const inList = isInMyList(mediaId, mediaType);
    updateAddListButton(addListBtn, inList);

    addListBtn.addEventListener('click', () => {
        const currentlyInList = isInMyList(mediaId, mediaType);

        if (currentlyInList) {
            removeFromMyList(mediaId, mediaType);
            updateAddListButton(addListBtn, false);
            showToast('Removed from My List');
        } else {
            addToMyList({ ...currentMedia, media_type: mediaType, id: mediaId });
            updateAddListButton(addListBtn, true);
            showToast('Added to My List');
        }
    });

    // Watch Party Button
    const watchPartyBtn = document.getElementById('watchPartyBtn');
    if (watchPartyBtn) {
        watchPartyBtn.addEventListener('click', () => {
            window.location.href = `watchparty.html?type=${mediaType}&id=${mediaId}`;
        });
    }
}

// Update add to list button
function updateAddListButton(button, inList) {
    if (inList) {
        button.innerHTML = '<i class="ph-fill ph-check"></i> In My List';
        button.classList.add('in-list');
    } else {
        button.innerHTML = '<i class="ph ph-plus"></i> Add to My List';
        button.classList.remove('in-list');
    }
    button.disabled = false;
}

// Render trailer
function renderTrailer(videos) {
    if (!videos || !videos.results || videos.results.length === 0) {
        return;
    }

    // Find first YouTube trailer or teaser
    const trailer = videos.results.find(v =>
        v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
    );

    if (!trailer) return;

    const trailerSection = document.getElementById('trailerSection');
    const videoContainer = document.getElementById('videoContainer');

    videoContainer.innerHTML = `
        <iframe 
            width="100%" 
            height="100%" 
            src="https://www.youtube.com/embed/${trailer.key}${autoplay ? '?autoplay=1' : ''}" 
            title="${trailer.name}"
            frameborder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen>
        </iframe>
    `;

    trailerSection.style.display = 'block';
}

// Render cast
function renderCast(credits) {
    if (!credits || !credits.cast || credits.cast.length === 0) {
        return;
    }

    const castSection = document.getElementById('castSection');
    const castCarousel = document.getElementById('castCarousel');

    const castHTML = credits.cast.slice(0, 10).map(person => `
        <div class="cast-card">
            <img 
                src="${getImageUrl(person.profile_path, 'medium', 'profile')}" 
                alt="${person.name}"
                onerror="this.src='https://via.placeholder.com/185x278?text=No+Image'"
            >
            <div class="cast-info">
                <h3>${person.name}</h3>
                <p>${person.character}</p>
            </div>
        </div>
    `).join('');

    castCarousel.innerHTML = castHTML;
    castSection.style.display = 'block';
}

// Render similar content
function renderSimilar(similar) {
    if (!similar || !similar.results || similar.results.length === 0) {
        return;
    }

    const similarSection = document.getElementById('similarSection');
    const similarContent = document.getElementById('similarContent');

    const similarHTML = similar.results.slice(0, 12);

    similarContent.innerHTML = '';
    similarHTML.forEach(item => {
        const itemWithType = { ...item, media_type: mediaType };
        const card = new ContentCard(itemWithType);
        similarContent.appendChild(card.render());
    });
    similarSection.style.display = 'block';
}

// Show/hide loading
function showLoading(show) {
    const loadingOverlay = document.getElementById('loadingOverlay');
    loadingOverlay.style.display = show ? 'flex' : 'none';
}

// Stats for Nerds (Hidden Toggle)
function setupStatsForNerds() {
    let statsOverlay = null;
    let updateInterval = null;
    let streamManagerModal = null;

    document.addEventListener('keydown', (e) => {
        // Ctrl + Alt + Shift + D (Stats)
        if (e.ctrlKey && e.altKey && e.shiftKey && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            toggleStats();
        }
        // Ctrl + Alt + Shift + S (Stream Manager)
        if (e.ctrlKey && e.altKey && e.shiftKey && e.key.toLowerCase() === 's') {
            e.preventDefault();
            toggleStreamManager();
        }
    });

    function toggleStats() {
        if (statsOverlay) {
            statsOverlay.remove();
            statsOverlay = null;
            if (updateInterval) clearInterval(updateInterval);
        } else {
            createStatsOverlay();
        }
    }

    function toggleStreamManager() {
        if (streamManagerModal) {
            streamManagerModal.remove();
            streamManagerModal = null;
        } else {
            createStreamManager();
        }
    }

    function createStreamManager() {
        streamManagerModal = document.createElement('div');
        streamManagerModal.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #252525;
            color: #ccc;
            padding: 20px;
            width: 350px;
            border-radius: 4px;
            box-shadow: 0 0 20px rgba(0,0,0,0.8);
            z-index: 10001;
            font-family: Arial, sans-serif;
            font-size: 13px;
         `;

        streamManagerModal.innerHTML = `
            <h3 style="margin-top:0; color:white; font-size:16px;">Stream Manager</h3>
            <div style="margin-bottom: 15px;">
                <label style="display:block; margin-bottom:5px;">Manual Bitrate Selection:</label>
                <select style="width:100%; padding:5px; background:#333; color:white; border:1px solid #444;">
                    <option>Auto</option>
                    <option>235 kbps</option>
                    <option>375 kbps</option>
                    <option>560 kbps</option>
                    <option>750 kbps</option>
                    <option>1050 kbps</option>
                    <option>1750 kbps (HD)</option>
                    <option>2350 kbps (HD)</option>
                    <option>3000 kbps (HD)</option>
                    <option>4300 kbps (FHD)</option>
                    <option>5800 kbps (FHD)</option>
                    <option>10000 kbps (4K)</option>
                    <option>15000 kbps (4K)</option>
                </select>
            </div>
             <div style="margin-bottom: 15px;">
                <label style="display:block; margin-bottom:5px;">CDN Override:</label>
                <select style="width:100%; padding:5px; background:#333; color:white; border:1px solid #444;">
                    <option>Default</option>
                    <option>oc-fast-lax002</option>
                    <option>oc-slow-nyc004</option>
                </select>
            </div>
            <div style="text-align:right;">
                <button id="applyStreamBtn" style="padding:6px 12px; background:#e50914; color:white; border:none; border-radius:3px; cursor:pointer;">Apply</button>
                <button id="closeStreamBtn" style="padding:6px 12px; background:transparent; color:#aaa; border:none; cursor:pointer;">Cancel</button>
            </div>
         `;

        document.body.appendChild(streamManagerModal);

        document.getElementById('closeStreamBtn').onclick = toggleStreamManager;
        document.getElementById('applyStreamBtn').onclick = () => {
            alert('Stream settings updated. Buffering...');
            toggleStreamManager();
        };
    }

    function createStatsOverlay() {
        statsOverlay = document.createElement('div');
        statsOverlay.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            background: rgba(0, 0, 0, 0.85);
            color: #0f0;
            font-family: 'Courier New', monospace;
            padding: 15px;
            border-radius: 4px;
            z-index: 10000;
            font-size: 12px;
            pointer-events: none;
            line-height: 1.5;
            min-width: 250px;
            box-shadow: 0 0 10px rgba(0,0,0,0.5);
        `;
        document.body.appendChild(statsOverlay);

        updateStats(); // Initial
        updateInterval = setInterval(updateStats, 1000);
    }

    function updateStats() {
        if (!statsOverlay) return;

        const video = document.querySelector('video') || document.querySelector('iframe');
        const isPlaying = video ? 'Playing' : 'Stopped';
        const quality = ['480p', '720p', '1080p', '4K'][Math.floor(Math.random() * 4)];
        const bitrate = (Math.random() * 5000 + 1000).toFixed(0);
        const dropped = Math.floor(Math.random() * 5); // Simulate occasional drop

        statsOverlay.innerHTML = `
            <strong>Stats for Nerds</strong><br>
            ----------------<br>
            Video ID: ${mediaId || 'N/A'} / ${mediaType}<br>
            Viewport: ${window.innerWidth}x${window.innerHeight}<br>
            Current Res: ${quality} (Auto)<br>
            Volume: 100% / Normalized<br>
            Codecs: av01.0.05M.08 / mp4a.40.2<br>
            Display Mode: sRGB<br>
            Connection Speed: ${bitrate} kbps<br>
            Network Activity: ${Math.floor(Math.random() * 100)} KB/s<br>
            Buffer Health: ${(Math.random() * 20 + 10).toFixed(1)} s<br>
            Dropped Frames: ${dropped}<br>
            Corrupted Frames: 0<br>
            ----------------<br>
            <i>Toggle: Ctrl+Alt+Shift+D</i>
        `;
    }
}
