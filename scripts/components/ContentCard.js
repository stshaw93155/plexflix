/**
 * PLEXFLIX - Content Card Component
 */

import { getImageUrl } from '../api.js';
import { addToMyList, removeFromMyList, isInMyList } from '../storage.js';
import { hoverCardController } from './HoverCard.js';
import { escapeHTML } from '../utils.js';

export class ContentCard {
  constructor(data, optionsOrSize = {}, rank = null) {
    this.data = data;

    // Backward Compatibility: If 2nd arg is string, treat as size
    if (typeof optionsOrSize === 'string') {
      this.options = {
        enableHover: true,
        size: optionsOrSize,
        rank: rank || null
      };
    } else {
      this.options = {
        enableHover: true,
        rank: null,
        size: 'poster',
        ...optionsOrSize
      };
    }

    this.cardElement = null;
    this.hoverTimeout = null;
  }

  render() {
    const { id, title, name, poster_path, backdrop_path, media_type } = this.data;
    const finalTitle = title || name || 'Untitled';
    const finalMediaType = media_type || 'movie';

    const displayTitle = escapeHTML(finalTitle);
    const imagePath = this.options.size === 'backdrop' ? backdrop_path : poster_path;
    const imageUrl = getImageUrl(imagePath, 'medium', this.options.size);

    const card = document.createElement('div');
    card.className = 'content-card';
    card.dataset.id = id;
    card.dataset.type = finalMediaType;

    // Top 10 Badge
    let badgeHtml = '';
    if (this.options.rank && this.options.rank <= 10) {
      badgeHtml = `<div class="top-10-badge"><span class="top-10-text">TOP</span><span class="top-10-rank">${this.options.rank}</span></div>`;
      card.classList.add('has-rank');
    }

    // Basic Structure
    card.innerHTML = `
            <div class="card-image-wrapper">
                <img src="${imageUrl}" alt="${displayTitle}" loading="lazy" class="card-img">
                ${badgeHtml}
                <!-- Static Overlay for mobile/Touch or when Hover Disabled -->
                <div class="card-overlay-static">
                   <div class="card-info">
                        <h3>${displayTitle}</h3>
                   </div>
                </div>
            </div>
        `;

    this.attachEvents(card);
    return card;
  }

  attachEvents(card) {
    // Hover Events - ONLY if enabled
    if (this.options.enableHover) {
      card.addEventListener('mouseenter', () => {
        // Pass this.data, NOT this.item
        hoverCardController.trigger(card, this.data);
      });

      card.addEventListener('mouseleave', () => {
        hoverCardController.cancelTrigger();
      });
    }

    // Click to navigate (Universal)
    // Note: If Hover is enabled, the HoverCard might intercept clicks or cover this card.
    // But HoverCard usually handles Play/Info clicks. 
    // This click listener is backup for when HoverCard isn't active or on mobile.
    card.addEventListener('click', (e) => {
      // Prevent nav if clicking a button inside (future proofing)
      if (e.target.closest('button')) return;

      const type = card.dataset.type;
      const id = card.dataset.id;
      window.location.href = `detail.html?type=${type}&id=${id}`;
    });
  }
}

// Skeleton card for loading states
export function createSkeletonCard() {
  const skeleton = document.createElement('div');
  skeleton.className = 'skeleton skeleton-card';
  return skeleton;
}
