/**
 * PLEXFLIX - Hover Card Component (Floating Preview)
 * Handles the floating video preview effect (Netflix-style tooltip).
 */

import { getImageUrl, getMovieVideos, getTVVideos, getTrailerUrl } from '../api.js';
import { addToMyList, removeFromMyList, isInMyList } from '../storage.js';
import { showToast } from './Toast.js';

export class HoverCard {
    constructor() {
        this.card = null;
        this.activeItem = null;
        this.isVisible = false;
        this.hideTimeout = null;
        this.hoverIntentTimeout = null; // For the 300ms delay
        this.playTimeout = null;
        this.activeElement = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized || document.getElementById('hover-card-portal')) return;

        // Create portal container
        const portal = document.createElement('div');
        portal.id = 'hover-card-portal';
        document.body.appendChild(portal);

        // Create the card DOM
        this.card = document.createElement('div');
        this.card.className = 'hover-card';
        this.card.innerHTML = `
            <div class="hover-card-media">
                <img class="hover-card-img" src="" alt="">
                <div class="hover-card-video-container"></div>
            </div>
            <div class="hover-card-info">
                <div class="hover-card-actions">
                    <button class="action-btn btn-play-fill"><i class="ph-fill ph-play"></i></button>
                    <button class="action-btn btn-add-list"><i class="ph ph-plus"></i></button>
                    <button class="action-btn btn-like"><i class="ph ph-thumbs-up"></i></button>
                    <button class="action-btn btn-more-info" style="margin-left: auto;"><i class="ph ph-caret-down"></i></button>
                </div>
                <div class="hover-card-meta">
                    <span class="match-score">98% Match</span>
                    <span class="age-limit">13+</span>
                    <span class="duration">2h 15m</span>
                    <span class="quality-badge">HD</span>
                </div>
                <div class="hover-genres">Action • Sci-Fi • Future</div>
            </div>
        `;
        portal.appendChild(this.card);

        // Events for the card itself (to keep it open while hovering the card)
        this.card.addEventListener('mouseenter', () => this.cancelHide());
        this.card.addEventListener('mouseleave', () => this.hide());

        this.initialized = true;
    }

    trigger(targetElement, item) {
        if (!this.initialized) this.init();

        if (this.hoverIntentTimeout) clearTimeout(this.hoverIntentTimeout);
        this.cancelHide();

        // User requested instant open (no delay)
        this.show(targetElement, item);
    }

    cancelTrigger() {
        if (this.hoverIntentTimeout) clearTimeout(this.hoverIntentTimeout);
    }

    show(targetElement, item) {
        // Clear pending hide
        if (this.hideTimeout) clearTimeout(this.hideTimeout);

        this.targetElement = targetElement;
        this.activeItem = item;

        // Push Siblings
        this.handleSiblingPush(targetElement, true);

        // Keep Row Arrows Visible
        const rowContainer = targetElement.closest('.row-container');
        if (rowContainer) rowContainer.classList.add('row-active');

        // Populate Content
        this.populateContent(item);
        this.attachCardEvents(item);

        // Position Logic - MORPH STYLE
        // 1. Get origin dimensions
        const rect = targetElement.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollLeft = window.scrollX || document.documentElement.scrollLeft;

        const startTop = rect.top + scrollTop;
        const startLeft = rect.left + scrollLeft;
        const startWidth = rect.width;
        const startHeight = rect.height;

        // 2. Calculate target dimensions (Expanded)
        const expandedWidth = 320;
        // Height = Video (16:9) + Info (approx 120px)
        // Video height is expandedWidth * 9/16
        const videoHeight = expandedWidth * (9 / 16);
        const infoHeight = 130;
        const expandedHeight = videoHeight + infoHeight; // Total estimated

        // 3. Calculate target position (Smart Anchoring)
        // Default: Center over origin
        let endLeft = startLeft + (startWidth / 2) - (expandedWidth / 2);

        // Smart Anchor Check
        const marginSafe = 100; // Threshold to detect edge cards

        // Check Left Edge
        if (startLeft < marginSafe) {
            // Anchor to Left
            endLeft = startLeft;
            // Allow slight shift if it's overly close to edge?
            if (endLeft < 10) endLeft = 10;
        }
        // Check Right Edge
        else if (rect.right > (window.innerWidth - marginSafe)) {
            // Anchor to Right (Align Right edges)
            // endLeft = (startLeft + startWidth) - expandedWidth;
            // Actually, keep it flush with right of original card
            endLeft = rect.right + scrollLeft - expandedWidth;

            if (endLeft + expandedWidth > window.innerWidth - 10) {
                endLeft = window.innerWidth - expandedWidth - 10;
            }
        }

        // Boundary checks (Safe fallback)
        if (endLeft < 10) endLeft = 10;
        if (endLeft + expandedWidth > window.innerWidth - 10) endLeft = window.innerWidth - expandedWidth - 10;

        const centerY = startTop + (startHeight / 2);
        let endTop = centerY - (expandedHeight / 2);

        // 4. Apply INITIAL State (Match poster)
        this.card.style.transition = 'none';
        this.card.style.left = `${startLeft}px`;
        this.card.style.top = `${startTop}px`;
        this.card.style.width = `${startWidth}px`;
        this.card.style.height = `${startHeight}px`;
        this.card.style.opacity = '1';
        this.card.style.transform = 'none';
        this.card.style.borderRadius = 'var(--radius-md)'; // Ensure matching
        this.card.classList.remove('visible'); // Remove expanded class but keep opaque

        // Ensure image fits
        const img = this.card.querySelector('.hover-card-img');
        if (img) img.style.opacity = '1';

        // Trigger reflow
        this.card.offsetHeight;

        // 5. Animate to TARGET State
        requestAnimationFrame(() => {
            // Use CSS transitions for smooth morph
            this.card.style.transition = 'all 0.3s cubic-bezier(0.2, 0, 0, 1)'; // Snappy eased

            this.card.style.left = `${endLeft}px`;
            this.card.style.top = `${endTop}px`;
            this.card.style.width = `${expandedWidth}px`;
            this.card.style.height = `${expandedHeight}px`;

            // Allow height to be auto after anim? 
            // Better to set fixed first.

            this.card.classList.add('visible');
        });

        // Fetch Trailer (Lazy load)
        this.fetchTrailer(item);
    }

    attachCardEvents(item) {
        // Simple event binding
        const playBtn = this.card.querySelector('.btn-play-fill');
        const listBtn = this.card.querySelector('.btn-add-list');
        const likeBtn = this.card.querySelector('.btn-like');
        const infoBtn = this.card.querySelector('.btn-more-info');

        // Clone to clear listeners
        const cloneAndReplace = (el) => {
            const newEl = el.cloneNode(true);
            el.replaceWith(newEl);
            return newEl;
        };

        const newPlayBtn = cloneAndReplace(playBtn);
        const newListBtn = cloneAndReplace(listBtn);
        const newLikeBtn = cloneAndReplace(likeBtn);
        const newInfoBtn = cloneAndReplace(infoBtn);

        // Re-bind
        newPlayBtn.onclick = (e) => {
            e.stopPropagation();
            window.location.href = `detail.html?type=${item.media_type || 'movie'}&id=${item.id}&autoplay=true`;
        };

        newListBtn.onclick = (e) => {
            e.stopPropagation();
            const inList = isInMyList(item.id, item.media_type || 'movie');
            if (inList) {
                removeFromMyList(item.id, item.media_type || 'movie');
                this.updateListButton(false);
                showToast('Removed from My List');
            } else {
                addToMyList({ ...item, media_type: item.media_type || 'movie' });
                this.updateListButton(true);
                showToast('Added to My List');
            }
        };

        // Click card bg
        this.card.onclick = (e) => {
            if (!e.target.closest('button')) {
                window.location.href = `detail.html?type=${item.media_type || 'movie'}&id=${item.id}`;
            }
        };
    }

    populateContent(item) {
        const { title, name, backdrop_path, poster_path, vote_average, id, media_type } = item;
        const imgSrc = getImageUrl(backdrop_path || poster_path, 'medium', 'backdrop');

        const imgEl = this.card.querySelector('.hover-card-img');
        if (imgEl) imgEl.src = imgSrc;

        this.updateListButton(isInMyList(id, media_type || 'movie'));

        const scoreEl = this.card.querySelector('.match-score');
        if (scoreEl) {
            const score = vote_average ? Math.round(vote_average * 10) : 75;
            scoreEl.textContent = `${score}% Match`;
            scoreEl.style.color = score > 80 ? '#46d369' : 'white';
        }

        // Reset video
        const vidContainer = this.card.querySelector('.hover-card-video-container');
        if (vidContainer) {
            vidContainer.innerHTML = '';
            vidContainer.classList.remove('visible');
        }
    }

    updateListButton(inList) {
        const btn = this.card.querySelector('.btn-add-list');
        if (!btn) return;
        const icon = btn.querySelector('i');
        if (inList) {
            btn.classList.add('in-list');
            icon.className = 'ph ph-check';
        } else {
            btn.classList.remove('in-list');
            icon.className = 'ph ph-plus';
        }
    }

    hide() {
        if (!this.card) return;

        // Reset Siblings
        if (this.targetElement) {
            this.handleSiblingPush(this.targetElement, false);
            const rowContainer = this.targetElement.closest('.row-container');
            if (rowContainer) rowContainer.classList.remove('row-active');
        }

        // Animate back to origin if target exists
        if (this.targetElement) {
            const rect = this.targetElement.getBoundingClientRect();
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const scrollLeft = window.scrollX || document.documentElement.scrollLeft;

            this.card.style.transition = 'all 0.2s ease-out';
            this.card.style.left = `${rect.left + scrollLeft}px`;
            this.card.style.top = `${rect.top + scrollTop}px`;
            this.card.style.width = `${rect.width}px`;
            this.card.style.height = `${rect.height}px`;
            this.card.classList.remove('visible');

            // Allow animation to finish before hiding fully
            setTimeout(() => {
                if (!this.card.classList.contains('visible')) {
                    this.card.style.opacity = '0';
                    this.card.style.transform = 'scale(0)'; // Move away
                }
            }, 200);

        } else {
            // Fallback
            this.card.style.opacity = '0';
            this.card.style.transform = 'translateY(10px) scale(0.96)';
            this.card.classList.remove('visible');
        }

        if (this.playTimeout) clearTimeout(this.playTimeout);
        if (this.hoverIntentTimeout) clearTimeout(this.hoverIntentTimeout);

        const container = this.card.querySelector('.hover-card-video-container');
        if (container) container.innerHTML = '';

        this.activeItem = null;
        this.targetElement = null;

        // Note: We don't remove from DOM, just hide.
    }

    async fetchTrailer(item) {
        const container = this.card.querySelector('.hover-card-video-container');
        if (!container) return;

        try {
            const apiFunc = item.media_type === 'tv' ? getTVVideos : getMovieVideos;
            const videos = await apiFunc(item.id);

            // Race check
            if (!this.activeItem || this.activeItem.id !== item.id) return;

            const trailerUrl = getTrailerUrl(videos);

            if (trailerUrl) {
                // Play after animation
                this.playTimeout = setTimeout(() => {
                    if (!this.activeItem || this.activeItem.id !== item.id) return;

                    const iframe = document.createElement('iframe');
                    // Ensure mute to allow autoplay
                    const src = trailerUrl.includes('?') ? `${trailerUrl}&mute=1` : `${trailerUrl}?mute=1`;
                    iframe.src = src;
                    iframe.className = 'hover-card-video';
                    iframe.allow = "autoplay; encrypted-media";

                    iframe.onload = () => {
                        iframe.classList.add('visible');
                        container.classList.add('visible');
                    };

                    container.innerHTML = '';
                    container.appendChild(iframe);
                }, 400);
            }
        } catch (e) {
            console.warn('Hover trailer fail', e);
        }
    }

    handleSiblingPush(target, active) {
        if (!target || !target.parentNode) return;

        const siblings = Array.from(target.parentNode.children);
        const targetIndex = siblings.indexOf(target);

        // Offset Logic: How much to push?
        // Card expands from ~200px to 320px = 120px growth.
        // 60px on each side.
        const offset = 70; // Slightly more for breathing room

        siblings.forEach((sibling, index) => {
            if (sibling === target) {
                // The target itself is hidden visually by the overlay, no transform needed?
                // Actually the morph covers it.
                sibling.style.opacity = active ? '0' : '1'; // Hide original while morph is active
                return;
            }

            sibling.style.transition = 'transform 0.3s cubic-bezier(0.2, 0, 0, 1), opacity 0.3s ease';

            if (active) {
                if (index < targetIndex) {
                    sibling.style.transform = `translateX(-${offset}px)`;
                } else {
                    sibling.style.transform = `translateX(${offset}px)`;
                }
                // Optional: dim siblings?
                sibling.style.opacity = '0.5';
            } else {
                sibling.style.transform = 'translateX(0)';
                sibling.style.opacity = '1';
            }
        });
    }

    cancelHide() {
        if (this.hideTimeout) clearTimeout(this.hideTimeout);
        // Also cancel any pending trigger if we moved *out*?
        // No, cancelHide is for keeping it open.
    }
}


export const hoverCardController = new HoverCard();
