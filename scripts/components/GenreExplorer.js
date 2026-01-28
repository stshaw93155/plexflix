
import { discoverMovies } from '../api.js';
import { ContentCard } from './ContentCard.js';
import { GENRES } from '../config.js';

export class GenreExplorer {
    constructor() {
        this.selectedGenreId = 28; // Default to Action
        this.genres = GENRES.movies.slice(0, 8); // Top 8 genres for cleaner UI
    }

    render() {
        const container = document.createElement('section');
        container.className = 'genre-explorer-section';
        container.innerHTML = `
            <h2 class="row-title" style="padding: 0 var(--space-6); margin-bottom: var(--space-6);">Explore by Genre</h2>
            <div class="genre-explorer-container">
                <div class="genre-menu">
                    ${this.genres.map(g => `
                        <button class="genre-btn ${g.id === this.selectedGenreId ? 'active' : ''}" data-id="${g.id}">
                            ${g.name}
                        </button>
                    `).join('')}
                </div>
                <div class="genre-content-panel" id="genreContentPanel">
                    <div class="genre-loader">Loading...</div>
                </div>
            </div>
        `;

        this.attachEvents(container);
        this.loadContent(this.selectedGenreId, container.querySelector('#genreContentPanel'));

        return container;
    }

    attachEvents(container) {
        const buttons = container.querySelectorAll('.genre-btn');
        const panel = container.getElementById('genreContentPanel');

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                if (id === this.selectedGenreId) return;

                // Update active state
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                this.selectedGenreId = id;
                this.loadContent(id, panel);
            });

            // Optional: Hover trigger as requested ("Hover or click")
            // Adding a small delay to prevent accidental triggers while scrolling
            let hoverTimeout;
            btn.addEventListener('mouseenter', () => {
                hoverTimeout = setTimeout(() => {
                    if (id !== this.selectedGenreId) {
                        buttons.forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                        this.selectedGenreId = id;
                        this.loadContent(id, panel);
                    }
                }, 300);
            });
            btn.addEventListener('mouseleave', () => clearTimeout(hoverTimeout));
        });
    }

    async loadContent(genreId, panel) {
        // Fade out
        panel.style.opacity = '0.5';

        try {
            const data = await discoverMovies({ with_genres: genreId, sort_by: 'popularity.desc' }, 1);
            const items = data.results.slice(0, 10); // Show top 10

            // Clear and Render
            panel.innerHTML = '';

            // Create a grid layout for the panel
            const grid = document.createElement('div');
            grid.className = 'genre-preview-grid';

            items.forEach((item, index) => {
                // First item could be a featured banner but for layout simplicity we stick to a grid
                const card = new ContentCard({ ...item, media_type: 'movie' });
                // We might want to add a special class to the first one if we wanted a "Large genre preview"
                // For now, consistent grid is safer for "WITHOUT changing layout" rule, 
                // but user asked for "Large genre preview".
                // Let's make the first item span 2 columns if we can, or just keep it simple first.
                grid.appendChild(card.render());
            });

            panel.appendChild(grid);

            // Fade in
            requestAnimationFrame(() => {
                panel.style.opacity = '1';
                panel.classList.add('fade-in-up');
            });

        } catch (e) {
            console.error('Genre load failed', e);
            panel.innerHTML = '<p>Failed to load genre content.</p>';
        }
    }
}
