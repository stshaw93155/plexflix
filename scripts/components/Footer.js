/**
 * PLEXFLIX - Universal Premium Footer
 */

export class Footer {
    constructor() {
        this.init();
    }

    init() {
        // Inject Styles
        if (!document.querySelector('link[href="styles/footer.css"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'styles/footer.css';
            document.head.appendChild(link);
        }

        // Render Footer
        this.render();

        // Attach Events
        this.attachMobileEvents();
    }

    render() {
        // Remove existing if any (to prevent duplicates during dev hot reloads)
        const existing = document.querySelector('.site-footer');
        if (existing) existing.remove();

        const footer = document.createElement('footer');
        footer.className = 'site-footer';
        footer.innerHTML = `
            <div class="footer-container">
                <div class="footer-grid">
                    
                    <!-- Column 1: Platform -->
                    <div class="footer-column">
                        <div class="footer-heading">Platform</div>
                        <div class="footer-links-container">
                            <a href="#" class="footer-link">About Us</a>
                            <a href="#" class="footer-link">Careers</a>
                            <a href="#" class="footer-link">Press</a>
                            <a href="#" class="footer-link">Blog</a>
                        </div>
                    </div>

                    <!-- Column 2: Help -->
                    <div class="footer-column">
                        <div class="footer-heading">Help & Support</div>
                        <div class="footer-links-container">
                            <a href="#" class="footer-link">Help Center</a>
                            <a href="#" class="footer-link">Contact Support</a>
                            <a href="#" class="footer-link">FAQs</a>
                            <a href="#" class="footer-link">Report a Problem</a>
                        </div>
                    </div>

                    <!-- Column 3: Legal -->
                    <div class="footer-column">
                        <div class="footer-heading">Legal</div>
                        <div class="footer-links-container">
                            <a href="#" class="footer-link">Terms of Use</a>
                            <a href="#" class="footer-link">Privacy Policy</a>
                            <a href="#" class="footer-link">Cookie Preferences</a>
                            <a href="#" class="footer-link">Content Guidelines</a>
                        </div>
                    </div>

                    <!-- Column 4: Social -->
                    <div class="footer-column">
                        <div class="footer-heading">Social</div>
                        <div class="footer-links-container">
                             <div class="footer-social">
                                <a href="#" class="social-icon" aria-label="Instagram"><i class="ph ph-instagram-logo"></i></a>
                                <a href="#" class="social-icon" aria-label="YouTube"><i class="ph ph-youtube-logo"></i></a>
                                <a href="#" class="social-icon" aria-label="X (Twitter)"><i class="ph ph-x-logo"></i></a>
                            </div>
                        </div>
                    </div>

                </div>

                <div class="footer-bottom">
                    <div class="copyright">© 2026 PLEXFLIX Inc.</div>
                    <select class="footer-lang-select" aria-label="Language">
                        <option value="en">English</option>
                        <option value="es">Español</option>
                        <option value="fr">Français</option>
                    </select>
                </div>
            </div>
        `;

        document.body.appendChild(footer);
    }

    attachMobileEvents() {
        const headings = document.querySelectorAll('.footer-heading');
        headings.forEach(heading => {
            heading.addEventListener('click', () => {
                if (window.innerWidth > 768) return; // Desktop ignore

                const column = heading.parentElement;
                column.classList.toggle('active');
            });
        });
    }
}

// Auto-init
new Footer();
