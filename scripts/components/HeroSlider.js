/**
 * PLEXFLIX - Hero Slider Component
 */

import { getImageUrl, getTrailerUrl, getMovieVideos, getTVVideos } from '../api.js';
import { addToMyList, removeFromMyList, isInMyList } from '../storage.js';
import { showToast } from './Toast.js';

export class HeroSlider {
    constructor(items) {
        this.items = items.slice(0, 5);
        this.currentIndex = 0;
        this.autoPlayInterval = null;
        this.videoTimeout = null;
        this.isVideoPlaying = false;
        this.currentPlayer = null; // Store YT Player instance
        this.apiReady = false;
        this.loadYoutubeAPI();
    }

    loadYoutubeAPI() {
        if (window.YT && window.YT.Player) {
            this.apiReady = true;
        } else {
            // Setup global callback if not already defined
            if (!window.onYouTubeIframeAPIReady) {
                window.onYouTubeIframeAPIReady = () => {
                    this.apiReady = true;
                };
            }

            if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
                const tag = document.createElement('script');
                tag.src = "https://www.youtube.com/iframe_api";
                const firstScriptTag = document.getElementsByTagName('script')[0];
                firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
            }
        }
    }

    render() {
        // ... (render string generation remains the same)
        const slider = document.createElement('div');
        slider.className = 'hero-slider-container';

        const slides = this.items.map((item, index) => {
            const { id, title, name, backdrop_path, poster_path, overview, vote_average, release_date, first_air_date, media_type } = item;
            const displayTitle = title || name;
            const imageUrl = getImageUrl(backdrop_path, 'large', 'backdrop');
            const posterUrl = getImageUrl(poster_path, 'medium', 'poster');
            const year = (release_date || first_air_date)?.split('-')[0] || '';
            const rating = vote_average ? vote_average.toFixed(1) : 'N/A';
            const inList = isInMyList(id, media_type || 'movie');

            return `
        <div class="hero-slide ${index === 0 ? 'active' : ''}" data-index="${index}" data-id="${id}" data-type="${media_type || 'movie'}">
          <div class="hero-slide-media">
            <img src="${imageUrl}" alt="${displayTitle}" class="hero-slide-bg">
            <div class="hero-video-container" id="hero-video-${index}"></div>
          </div>
          <div class="hero-slide-content">
             <div class="hero-poster-wrapper">
                <img src="${posterUrl}" class="hero-mini-poster fade-in" alt="${displayTitle}">
             </div>
            <h2>${displayTitle}</h2>
            <div class="hero-meta">
              <span class="match-score">98% Match</span>
              <span>${year}</span>
              <span class="hd-badge">4K HDR</span>
            </div>
            <p class="hero-description">${overview || 'No description available.'}</p>
            <div class="hero-actions">
              <button class="hero-btn btn-play" data-id="${id}" data-type="${media_type}">
                <i class="ph-fill ph-play"></i> Play
              </button>
              <button class="hero-btn btn-info" data-id="${id}" data-type="${media_type}">
                <i class="ph ph-info"></i> More Info
              </button>
               <button class="hero-btn btn-list ${inList ? 'in-list' : ''}" data-id="${id}" data-type="${media_type}">
                <i class="ph ${inList ? 'ph-check' : 'ph-plus'}"></i>
              </button>
            </div>
          </div>
        </div>
      `;
        }).join('');

        const indicators = this.items.map((_, index) =>
            `<div class="indicator ${index === 0 ? 'active' : ''}" data-index="${index}"></div>`
        ).join('');

        slider.innerHTML = `
      ${slides}
      <div class="slider-indicators">
        ${indicators}
      </div>
      <button class="hero-volume-btn" id="heroVolumeBtn">
        <i class="ph ph-speaker-slash"></i>
      </button>
      <div class="hero-vignette"></div>
    `;

        // Arrows are added in attachEvents
        this.attachEvents(slider);
        this.startAutoPlay();

        // Start video sequence for first slide
        this.scheduleVideo(this.items[0], slider.querySelector('.hero-slide.active'), 0);

        return slider;
    }

    attachEvents(slider) {
        // Volume Toggle
        const volumeBtn = slider.querySelector('#heroVolumeBtn');
        volumeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMute(volumeBtn);
        });

        // Indicator clicks
        slider.querySelectorAll('.indicator').forEach(indicator => {
            indicator.addEventListener('click', () => {
                const index = parseInt(indicator.dataset.index);
                this.goToSlide(index, slider);
                this.resetAutoPlay();
            });
        });

        // Play buttons
        slider.querySelectorAll('.btn-play').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.type;
                const id = btn.dataset.id;
                window.location.href = `detail.html?type=${type}&id=${id}&autoplay=true`;
            });
        });

        // Info buttons
        slider.querySelectorAll('.btn-info').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.type;
                const id = btn.dataset.id;
                window.location.href = `detail.html?type=${type}&id=${id}`;
            });
        });

        // My List buttons
        slider.querySelectorAll('.btn-list').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                const type = btn.dataset.type;
                const item = this.items.find(i => i.id === id);
                const inList = isInMyList(id, type);

                if (inList) {
                    removeFromMyList(id, type);
                    btn.classList.remove('in-list');
                    btn.querySelector('i').className = 'ph ph-plus';
                    showToast('Removed from My List');
                } else {
                    addToMyList({ ...item, media_type: type });
                    btn.classList.add('in-list');
                    btn.querySelector('i').className = 'ph ph-check';
                    showToast('Added to My List');
                }
            });
        });

        // Navigation Arrows
        const prevBtn = document.createElement('button');
        prevBtn.className = 'hero-arrow hero-prev';
        prevBtn.innerHTML = '<i class="ph ph-caret-left"></i>';
        slider.appendChild(prevBtn);

        const nextBtn = document.createElement('button');
        nextBtn.className = 'hero-arrow hero-next';
        nextBtn.innerHTML = '<i class="ph ph-caret-right"></i>';
        slider.appendChild(nextBtn);

        prevBtn.addEventListener('click', () => {
            const nextIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
            this.goToSlide(nextIndex, slider);
            this.resetAutoPlay();
        });

        nextBtn.addEventListener('click', () => {
            this.advanceSlide();
            this.resetAutoPlay();
        });

        // Pause autoplay on hover
        slider.addEventListener('mouseenter', () => this.stopAutoPlay());
        slider.addEventListener('mouseleave', () => this.startAutoPlay());
    }

    toggleMute(btn) {
        if (!this.currentPlayer) return;

        // Check current state directly from player if possible, or use button state
        const isMuted = this.currentPlayer.isMuted();

        if (isMuted) {
            this.currentPlayer.unMute();
            this.currentPlayer.setVolume(100);
            btn.innerHTML = '<i class="ph ph-speaker-high"></i>';
        } else {
            this.currentPlayer.mute();
            btn.innerHTML = '<i class="ph ph-speaker-slash"></i>';
        }
    }

    advanceSlide() {
        const slider = document.querySelector('.hero-slider-container');
        if (slider) {
            const nextIndex = (this.currentIndex + 1) % this.items.length;
            this.goToSlide(nextIndex, slider);
        }
    }

    goToSlide(index, slider) {
        if (index === this.currentIndex) return;

        const slides = slider.querySelectorAll('.hero-slide');
        const indicators = slider.querySelectorAll('.indicator');

        // Cleanup current slide
        this.stopVideo(slides[this.currentIndex]);
        slides[this.currentIndex]?.classList.remove('active');
        indicators[this.currentIndex]?.classList.remove('active');

        this.currentIndex = index;

        // Activate new slide
        const newSlide = slides[this.currentIndex];
        newSlide?.classList.add('active');
        indicators[this.currentIndex]?.classList.add('active');

        // Schedule video for new slide
        this.scheduleVideo(this.items[this.currentIndex], newSlide, this.currentIndex);
    }

    scheduleVideo(item, slideElement, index) {
        if (this.videoTimeout) clearTimeout(this.videoTimeout);
        this.isVideoPlaying = false;

        this.videoTimeout = setTimeout(() => {
            if (this.apiReady || (window.YT && window.YT.Player)) {
                this.apiReady = true;
                this.playVideo(item, slideElement, index);
            } else {
                // Poll again in 1s if API not ready
                setTimeout(() => {
                    if (window.YT && window.YT.Player) {
                        this.apiReady = true;
                        this.playVideo(item, slideElement, index);
                    }
                }, 1000);
            }
        }, 2000); // 2 seconds delay
    }

    async playVideo(item, slideElement, index) {
        if (!slideElement || !slideElement.classList.contains('active')) return;

        const containerId = `hero-video-${index}`;
        const container = document.getElementById(containerId);

        // Safety check if the element exists in DOM
        if (!container) return;

        try {
            const apiFunc = item.media_type === 'tv' ? getTVVideos : getMovieVideos;
            const videos = await apiFunc(item.id);
            const trailerUrl = getTrailerUrl(videos);

            // Check active again after async fetch
            if (!slideElement.classList.contains('active')) return;

            if (!trailerUrl) {
                console.warn(`No trailer found for ${item.title || item.name}`);
                return;
            }

            // Extract ID
            // format: https://www.youtube.com/embed/VIDEO_ID?autoplay=1
            const videoIdMatch = trailerUrl.match(/embed\/([^?]+)/);
            const videoId = videoIdMatch ? videoIdMatch[1] : null;

            if (videoId && this.apiReady) {
                // Determine container
                container.innerHTML = '';
                // Create a div for YT to replace
                const playerDiv = document.createElement('div');
                container.appendChild(playerDiv);

                // Check button state for persistent volume across slides
                const volumeBtn = document.getElementById('heroVolumeBtn');
                const shouldBeMuted = volumeBtn ? volumeBtn.querySelector('.ph-speaker-slash') !== null : true;

                this.currentPlayer = new YT.Player(playerDiv, {
                    height: '100%',
                    width: '100%',
                    videoId: videoId,
                    playerVars: {
                        'autoplay': 1,
                        'controls': 0,
                        'mute': shouldBeMuted ? 1 : 0,
                        'rel': 0,
                        'showinfo': 0,
                        'modestbranding': 1,
                        'loop': 0,
                        'playlist': videoId,
                        'disablekb': 1,
                        'fs': 0,
                        'iv_load_policy': 3
                    },
                    events: {
                        'onReady': (event) => {
                            event.target.playVideo();

                            // Ensure mute state matches logic (sometimes autoplay forces mute)
                            if (!shouldBeMuted) {
                                event.target.unMute();
                                event.target.setVolume(100);
                            }

                            container.classList.add('visible');
                            // Only hide BG if video actually starts roughly
                            setTimeout(() => {
                                const bg = slideElement.querySelector('.hero-slide-bg');
                                if (bg) bg.style.opacity = '0';
                            }, 500);
                            this.isVideoPlaying = true;
                            this.stopAutoPlay(); // Stop global interval
                        },
                        'onStateChange': (event) => {
                            // YT.PlayerState.ENDED is 0
                            if (event.data === 0) {
                                this.advanceSlide();
                                this.startAutoPlay();
                            }
                        },
                        'onError': () => {
                            console.warn("YT Player Error");
                            this.stopVideo(slideElement); // Revert to image
                        }
                    }
                });
            }
        } catch (e) {
            console.warn('Hero video fetch/play failed', e);
        }
    }

    stopVideo(slideElement) {
        if (this.videoTimeout) clearTimeout(this.videoTimeout);

        // Destroy YT player
        if (this.currentPlayer) {
            try { this.currentPlayer.destroy(); } catch (e) { }
            this.currentPlayer = null;
        }

        const container = slideElement ? slideElement.querySelector('.hero-video-container') : null;
        if (container) {
            container.innerHTML = '';
            container.classList.remove('visible');
        }

        const img = slideElement ? slideElement.querySelector('.hero-slide-bg') : null;
        if (img) img.style.opacity = '1';

        this.isVideoPlaying = false;
    }

    startAutoPlay() {
        if (this.isVideoPlaying) return;
        if (this.autoPlayInterval) clearInterval(this.autoPlayInterval);
        this.autoPlayInterval = setInterval(() => this.advanceSlide(), 8000); // 8s fallback
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    resetAutoPlay() {
        this.stopAutoPlay();
        this.startAutoPlay();
    }
}
