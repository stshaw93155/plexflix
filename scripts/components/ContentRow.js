/**
 * PLEXFLIX - Content Row Component
 */

import { ContentCard, createSkeletonCard } from './ContentCard.js';

export class ContentRow {
    constructor(config) {
        this.config = config;
        this.items = [];
        this.currentPage = 1;
    }

    async loadContent() {
        // Content loading will be handled by the page
        return [];
    }

    render(items) {
        this.items = items;

        const row = document.createElement('div');
        row.className = 'content-row';
        row.id = this.config.id;

        row.innerHTML = `
      <div class="row-header">
        <h3 class="row-title">${this.config.title}</h3>
      </div>
      <div class="row-container">
        <button class="row-arrow row-arrow-left">
          <i class="ph ph-caret-left"></i>
        </button>
        <div class="row-scroll">
          ${items.length === 0 ? this.renderSkeletons() : ''}
        </div>
        <button class="row-arrow row-arrow-right">
          <i class="ph ph-caret-right"></i>
        </button>
      </div>
    `;

        const scrollContainer = row.querySelector('.row-scroll');

        if (items.length > 0) {
            items.forEach(item => {
                const card = new ContentCard(item);
                scrollContainer.appendChild(card.render());
            });
        }

        this.attachScrollEvents(row);

        // Initial check for arrow visibility
        setTimeout(() => {
            const scrollContainer = row.querySelector('.row-scroll');
            if (scrollContainer) {
                const evt = new Event('scroll');
                scrollContainer.dispatchEvent(evt);
            }
        }, 100);

        return row;
    }

    renderSkeletons() {
        return Array(6).fill(null).map(() =>
            createSkeletonCard().outerHTML
        ).join('');
    }

    attachScrollEvents(row) {
        const scrollContainer = row.querySelector('.row-scroll');
        const leftArrow = row.querySelector('.row-arrow-left');
        const rightArrow = row.querySelector('.row-arrow-right');

        const scrollAmount = 600;

        leftArrow?.addEventListener('click', () => {
            scrollContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        });

        rightArrow?.addEventListener('click', () => {
            scrollContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        });

        // Initialize left arrow as hidden
        leftArrow?.classList.add('hidden-arrow');

        // Update arrow visibility based on scroll position
        scrollContainer?.addEventListener('scroll', () => {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainer;

            if (leftArrow) {
                if (scrollLeft > 0) {
                    leftArrow.classList.remove('hidden-arrow');
                } else {
                    leftArrow.classList.add('hidden-arrow');
                }
            }

            if (rightArrow) {
                if (scrollLeft < scrollWidth - clientWidth - 10) {
                    rightArrow.classList.remove('hidden-arrow');
                } else {
                    rightArrow.classList.add('hidden-arrow');
                }
            }
        });
    }
}
