/**
 * PLEXFLIX - Global Settings Modal
 */

import { getActiveProfile, updateProfile } from '../storage.js';

export class SettingsModal {
    constructor() {
        this.initialized = false;
        this.modal = null;
        this.activeTab = 'general';
    }

    init() {
        if (this.initialized) return;

        // Inject Stylesheet if not present
        if (!document.querySelector('link[href="styles/settings-modal.css"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'styles/settings-modal.css';
            document.head.appendChild(link);
        }

        // Create Modal HTML
        this.modal = document.createElement('div');
        this.modal.className = 'settings-modal-backdrop';
        this.modal.innerHTML = `
            <div class="settings-modal">
                <div class="settings-sidebar">
                    <div class="settings-sidebar-header">
                        <i class="ph-fill ph-gear"></i> Settings
                    </div>
                    <nav class="settings-nav">
                        <div class="settings-nav-item active" data-tab="general">
                            <i class="ph ph-sliders"></i> General
                        </div>
                        <div class="settings-nav-item" data-tab="account">
                            <i class="ph ph-user-circle"></i> Account
                        </div>
                        <div class="settings-nav-item" data-tab="playback">
                            <i class="ph ph-play-circle"></i> Playback
                        </div>
                        <div class="settings-nav-item" data-tab="profile">
                            <i class="ph ph-users"></i> Profile
                        </div>
                    </nav>
                </div>
                
                <div class="settings-content">
                    <button class="settings-close"><i class="ph ph-x"></i></button>
                    
                    <!-- General Tab -->
                    <div class="settings-section active" id="tab-general">
                        <div class="settings-section-header">
                            <div class="settings-section-title">General Settings</div>
                            <div class="settings-section-desc">App preferences and localization.</div>
                        </div>
                        
                        <div class="settings-group">
                            <label class="settings-label">App Language</label>
                            <select class="settings-input">
                                <option value="en">English (United States)</option>
                                <option value="es">Español</option>
                                <option value="fr">Français</option>
                                <option value="ja">日本語</option>
                            </select>
                        </div>

                         <div class="settings-toggle">
                            <div class="toggle-info">
                                <h4>Trailers Autoplay</h4>
                                <p>Play trailers automatically on Home screen hover.</p>
                            </div>
                            <div class="toggle-switch active" id="toggle-trailer-autoplay"></div>
                        </div>
                    </div>

                    <!-- Account Tab -->
                    <div class="settings-section" id="tab-account">
                         <div class="settings-section-header">
                            <div class="settings-section-title">Account</div>
                            <div class="settings-section-desc">Membership and billing details.</div>
                        </div>

                        <div class="settings-group">
                             <div class="settings-toggle">
                                <div class="toggle-info">
                                    <h4>Email Address</h4>
                                    <p>admin@plexflix.com</p>
                                </div>
                                <button class="btn btn-secondary">Update</button>
                            </div>
                        </div>

                        <div class="settings-group">
                             <div class="settings-toggle">
                                <div class="toggle-info">
                                    <h4>Password</h4>
                                    <p>••••••••••••</p>
                                </div>
                                <button class="btn btn-secondary">Change</button>
                            </div>
                        </div>

                        <div class="settings-group">
                             <div class="settings-toggle">
                                <div class="toggle-info">
                                    <h4>Subscription Plan</h4>
                                    <p style="color:#e50914; font-weight:bold;">Premium 4K Ultra HD</p>
                                </div>
                                <button class="btn btn-secondary">Manage</button>
                            </div>
                        </div>
                    </div>

                    <!-- Playback Tab -->
                    <div class="settings-section" id="tab-playback">
                         <div class="settings-section-header">
                            <div class="settings-section-title">Playback Controls</div>
                            <div class="settings-section-desc">Autoplay and quality settings.</div>
                        </div>

                        <div class="settings-toggle">
                            <div class="toggle-info">
                                <h4>Autoplay Next Episode</h4>
                                <p>Automatically start the next episode when one finishes.</p>
                            </div>
                            <div class="toggle-switch active" id="toggle-autoplay-next"></div>
                        </div>

                        <div class="settings-toggle">
                            <div class="toggle-info">
                                <h4>Data Saver</h4>
                                <p>Reduce video quality to save data.</p>
                            </div>
                            <div class="toggle-switch" id="toggle-data-saver"></div>
                        </div>
                    </div>

                     <!-- Profile Tab -->
                    <div class="settings-section" id="tab-profile">
                         <div class="settings-section-header">
                            <div class="settings-section-title">Edit Profile</div>
                            <div class="settings-section-desc">Change your appearance and name.</div>
                        </div>

                        <div class="settings-group">
                            <label class="settings-label">Profile Name</label>
                            <input type="text" class="settings-input" id="profile-name-input" value="">
                        </div>

                        <div class="settings-toggle">
                             <div class="toggle-info">
                                <h4>Kids Profile</h4>
                                <p>Limit content to 12+ and below.</p>
                            </div>
                            <div class="toggle-switch" id="toggle-kids-mode"></div>
                        </div>

                        <button class="btn btn-primary" id="save-profile-btn">Save Changes</button>
                    </div>

                </div>
            </div>
        `;

        document.body.appendChild(this.modal);
        this.initialized = true;

        this.attachEvents();
        this.loadPreferences();
    }

    attachEvents() {
        // Tab Switching
        const navItems = this.modal.querySelectorAll('.settings-nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const tab = item.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Close
        const closeBtn = this.modal.querySelector('.settings-close');
        closeBtn.addEventListener('click', () => this.close());

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.close();
        });

        // Toggles
        const switches = this.modal.querySelectorAll('.toggle-switch');
        switches.forEach(sw => {
            sw.addEventListener('click', () => {
                sw.classList.toggle('active');
                this.savePreferences();
            });
        });

        // Profile Save
        const saveBtn = this.modal.querySelector('#save-profile-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.saveProfileChanges();
            });
        }
    }

    switchTab(tabId) {
        // Update Nav
        this.modal.querySelectorAll('.settings-nav-item').forEach(el => {
            el.classList.toggle('active', el.dataset.tab === tabId);
        });

        // Update Content
        this.modal.querySelectorAll('.settings-section').forEach(el => {
            el.classList.remove('active');
            // Tiny timeout for fade effect if desired, or straight display
        });

        const target = this.modal.querySelector(`#tab-${tabId}`);
        if (target) target.classList.add('active');
    }

    open() {
        if (!this.initialized) this.init();

        // Refresh dynamic values
        const profile = getActiveProfile();
        if (profile) {
            const nameInput = this.modal.querySelector('#profile-name-input');
            const kidsToggle = this.modal.querySelector('#toggle-kids-mode');
            if (nameInput) nameInput.value = profile.name;
            if (kidsToggle) {
                if (profile.isKids) kidsToggle.classList.add('active');
                else kidsToggle.classList.remove('active');
            }
        }

        // Show
        setTimeout(() => this.modal.classList.add('visible'), 10);
    }

    close() {
        this.modal.classList.remove('visible');
    }

    loadPreferences() {
        // Load settings from localStorage
        const config = JSON.parse(localStorage.getItem('plexflix_settings') || '{}');
        const map = {
            'trailer_autoplay': '#toggle-trailer-autoplay',
            'autoplay_next': '#toggle-autoplay-next',
            'data_saver': '#toggle-data-saver'
        };

        for (const [key, selector] of Object.entries(map)) {
            const el = this.modal.querySelector(selector);
            if (el && config[key] !== undefined) {
                if (config[key]) el.classList.add('active');
                else el.classList.remove('active');
            }
        }
    }

    savePreferences() {
        const config = {
            trailer_autoplay: this.modal.querySelector('#toggle-trailer-autoplay').classList.contains('active'),
            autoplay_next: this.modal.querySelector('#toggle-autoplay-next').classList.contains('active'),
            data_saver: this.modal.querySelector('#toggle-data-saver').classList.contains('active')
        };
        localStorage.setItem('plexflix_settings', JSON.stringify(config));
    }

    saveProfileChanges() {
        const nameInput = this.modal.querySelector('#profile-name-input');
        const kidsToggle = this.modal.querySelector('#toggle-kids-mode');

        const profile = getActiveProfile();
        if (profile && nameInput) {
            profile.name = nameInput.value;
            profile.isKids = kidsToggle.classList.contains('active');

            updateProfile(profile);
            alert('Profile updated! Refreshing...');
            location.reload();
        }
    }
}

export const settingsModal = new SettingsModal();
