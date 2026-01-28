/**
 * PLEXFLIX - Local Storage Management
 */

import { APP_CONFIG } from './config.js';

const KEYS = {
    ...APP_CONFIG.STORAGE_KEYS,
    PROFILES: 'plexflix_profiles',
    ACTIVE_PROFILE: 'plexflix_active_profile_id'
};

// --- Authentication ---
export function setAuthToken(token) {
    localStorage.setItem(KEYS.AUTH_TOKEN, token);
}

export function getAuthToken() {
    return localStorage.getItem(KEYS.AUTH_TOKEN);
}

export function isAuthenticated() {
    return !!getAuthToken();
}

export function logout() {
    localStorage.removeItem(KEYS.AUTH_TOKEN);
    localStorage.removeItem(KEYS.ACTIVE_PROFILE);
    // We keep user data and profiles for convenience on re-login (demo behavior)
}

// --- User Data (Account Level) ---
export function setUserData(userData) {
    localStorage.setItem(KEYS.USER_DATA, JSON.stringify(userData));
    // Initialize default profile if none exists
    initializeProfiles(userData);
}

export function getUserData() {
    const data = localStorage.getItem(KEYS.USER_DATA);
    return data ? JSON.parse(data) : null;
}

// --- Profile Management ---

export function initializeProfiles(userData) {
    const existingProfiles = getProfiles();
    if (existingProfiles.length === 0) {
        // Create default profile from user data
        const defaultProfile = {
            id: 'p-' + Date.now(),
            name: userData.name || 'User',
            avatar: 'https://i.pravatar.cc/150?img=68',
            isKids: false,
            settings: {
                autoplay: true,
                quality: 'auto'
            }
        };
        saveProfiles([defaultProfile]);
        setActiveProfile(defaultProfile.id);

        // MIGRATE OLD DATA
        migrateLegacyData(defaultProfile.id);
    }
}

function migrateLegacyData(profileId) {
    const oldList = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.MY_LIST);
    const oldHistory = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CONTINUE_WATCHING);

    if (oldList) {
        localStorage.setItem(`plexflix_mylist_${profileId}`, oldList);
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.MY_LIST); // Cleanup
    }

    if (oldHistory) {
        localStorage.setItem(`plexflix_history_${profileId}`, oldHistory);
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.CONTINUE_WATCHING); // Cleanup
    }
}

export function getProfiles() {
    const data = localStorage.getItem(KEYS.PROFILES);
    return data ? JSON.parse(data) : [];
}

export function saveProfiles(profiles) {
    localStorage.setItem(KEYS.PROFILES, JSON.stringify(profiles));
}

export function getActiveProfileId() {
    return localStorage.getItem(KEYS.ACTIVE_PROFILE);
}

export function getActiveProfile() {
    const id = getActiveProfileId();
    const profiles = getProfiles();
    return profiles.find(p => p.id === id) || profiles[0]; // Fallback to first
}

export function setActiveProfile(id) {
    localStorage.setItem(KEYS.ACTIVE_PROFILE, id);
    window.dispatchEvent(new Event('profileChanged'));
}

export function addProfile(name, avatar, isKids = false) {
    const profiles = getProfiles();
    if (profiles.length >= 5) return null; // Max 5 profiles

    const newProfile = {
        id: 'p-' + Date.now(),
        name,
        avatar,
        isKids,
        settings: {
            autoplay: true,
            quality: 'auto'
        }
    };

    profiles.push(newProfile);
    saveProfiles(profiles);
    return newProfile;
}

export function updateProfile(id, updates) {
    const profiles = getProfiles();
    const index = profiles.findIndex(p => p.id === id);
    if (index !== -1) {
        profiles[index] = { ...profiles[index], ...updates };
        saveProfiles(profiles);
        return profiles[index];
    }
    return null;
}

export function deleteProfile(id) {
    let profiles = getProfiles();
    // Prevent deleting the last profile
    if (profiles.length <= 1) return false;

    profiles = profiles.filter(p => p.id !== id);
    saveProfiles(profiles);

    // Cleanup data
    localStorage.removeItem(`plexflix_mylist_${id}`);
    localStorage.removeItem(`plexflix_history_${id}`);

    // If active profile was deleted, switch to first
    if (getActiveProfileId() === id) {
        setActiveProfile(profiles[0].id);
    }
    return true;
}

// --- My List (Profile Scoped) ---

function getProfileKey(baseKey) {
    const profileId = getActiveProfileId();
    if (!profileId) {
        // Fallback or initialization phase
        const profiles = getProfiles();
        if (profiles.length > 0) return `plexflix_${baseKey}_${profiles[0].id}`;
        return `plexflix_${baseKey}_temp`;
    }
    return `plexflix_${baseKey}_${profileId}`;
}

export function getMyList() {
    const key = getProfileKey('mylist');
    const list = localStorage.getItem(key);
    return list ? JSON.parse(list) : [];
}

export function addToMyList(item) {
    const list = getMyList();
    const exists = list.find(i => i.id === item.id && i.media_type === item.media_type);
    if (!exists) {
        list.unshift(item);
        const key = getProfileKey('mylist');
        localStorage.setItem(key, JSON.stringify(list));
    }
    return list;
}

export function removeFromMyList(itemId, mediaType) {
    let list = getMyList();
    list = list.filter(i => !(i.id === itemId && i.media_type === mediaType));
    const key = getProfileKey('mylist');
    localStorage.setItem(key, JSON.stringify(list));
    return list;
}

export function isInMyList(itemId, mediaType) {
    const list = getMyList();
    return list.some(i => i.id === itemId && i.media_type === mediaType);
}

// --- Continue Watching (Profile Scoped) ---

export function getContinueWatching() {
    const key = getProfileKey('history');
    const list = localStorage.getItem(key);
    return list ? JSON.parse(list) : [];
}

export function addToContinueWatching(item, progress = 0) {
    // Check if kids profile and filter if needed (could be done here or in view)
    const profile = getActiveProfile();
    // Logic to save

    let list = getContinueWatching();
    const existingIndex = list.findIndex(i => i.id === item.id && i.media_type === item.media_type);

    const watchItem = { ...item, progress, lastWatched: new Date().toISOString() };

    if (existingIndex >= 0) {
        list[existingIndex] = watchItem;
    } else {
        list.unshift(watchItem);
    }

    if (list.length > 20) list = list.slice(0, 20);

    const key = getProfileKey('history');
    localStorage.setItem(key, JSON.stringify(list));
    return list;
}

// --- Preferences (Profile Scoped) ---

export function getPreferences() {
    const profile = getActiveProfile();
    return profile?.settings || { autoplay: true, quality: 'auto' };
}

export function setPreferences(settings) {
    const profileId = getActiveProfileId();
    if (profileId) {
        updateProfile(profileId, { settings });
    }
}
