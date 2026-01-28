/**
 * PLEXFLIX - Social Engine
 * Handles friends, followers, and social interactions using localStorage
 */

import { MOCK_USERS } from './mock-users.js';

const STORAGE_KEYS = {
    FRIENDS: 'plexflix_friends',
    FRIEND_REQUESTS: 'plexflix_friend_requests',
    FOLLOWING: 'plexflix_following',
    FOLLOWERS: 'plexflix_followers',
    NOTIFICATIONS: 'plexflix_notifications',
    USER_SETTINGS: 'plexflix_social_settings'
};

class SocialEngine {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('plexflix_user_data')) || { name: 'Guest' };
        this.initializeStorage();
    }

    initializeStorage() {
        if (!localStorage.getItem(STORAGE_KEYS.FRIENDS)) {
            localStorage.setItem(STORAGE_KEYS.FRIENDS, JSON.stringify([]));
        }
        if (!localStorage.getItem(STORAGE_KEYS.FRIEND_REQUESTS)) {
            // Seed some initial requests for demo
            localStorage.setItem(STORAGE_KEYS.FRIEND_REQUESTS, JSON.stringify([
                { from: MOCK_USERS[1], status: 'pending', timestamp: Date.now() }
            ]));
        }
        if (!localStorage.getItem(STORAGE_KEYS.FOLLOWING)) {
            localStorage.setItem(STORAGE_KEYS.FOLLOWING, JSON.stringify([]));
        }
    }

    // --- Friends System ---

    getFriends() {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.FRIENDS) || '[]');
    }

    getFriendRequests() {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.FRIEND_REQUESTS) || '[]');
    }

    sendFriendRequest(userId) {
        // In a real app this would send to server. Here we just mock it.
        const user = MOCK_USERS.find(u => u.id === userId);
        if (!user) return { success: false, message: 'User not found' };

        // Check if already friends
        const friends = this.getFriends();
        if (friends.find(f => f.id === userId)) {
            return { success: false, message: 'Already friends' };
        }

        return { success: true, message: 'Friend request sent!' };
    }

    acceptFriendRequest(requestId) {
        const requests = this.getFriendRequests();
        const requestIndex = requests.findIndex(r => r.from.id === requestId);

        if (requestIndex === -1) return false;

        const request = requests[requestIndex];

        // Add to friends
        const friends = this.getFriends();
        friends.push(request.from);
        localStorage.setItem(STORAGE_KEYS.FRIENDS, JSON.stringify(friends));

        // Remove request
        requests.splice(requestIndex, 1);
        localStorage.setItem(STORAGE_KEYS.FRIEND_REQUESTS, JSON.stringify(requests));

        this.addNotification(`You are now friends with ${request.from.name}`);
        return true;
    }

    // --- Influencer / Follower System ---

    getFollowing() {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.FOLLOWING) || '[]');
    }

    toggleFollow(userId) {
        const following = this.getFollowing();
        const index = following.findIndex(u => u.id === userId);
        const user = MOCK_USERS.find(u => u.id === userId);

        if (index !== -1) {
            // Unfollow
            following.splice(index, 1);
            localStorage.setItem(STORAGE_KEYS.FOLLOWING, JSON.stringify(following));
            return { following: false, message: `Unfollowed ${user?.name}` };
        } else {
            // Follow
            if (user) {
                following.push(user);
                localStorage.setItem(STORAGE_KEYS.FOLLOWING, JSON.stringify(following));
                return { following: true, message: `Following ${user.name}` };
            }
        }
        return { success: false };
    }

    // --- Notifications ---

    addNotification(message, type = 'info') {
        const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
        notifications.unshift({
            id: Date.now(),
            message,
            type,
            read: false,
            timestamp: Date.now()
        });
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    }

    getUnreadNotificationsCount() {
        const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
        return notifications.filter(n => !n.read).length;
    }

    markNotificationsRead() {
        const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
        notifications.forEach(n => n.read = true);
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    }

    // --- Search ---

    searchUsers(query) {
        if (!query) return [];
        const lowerQuery = query.toLowerCase();
        return MOCK_USERS.filter(u =>
            u.name.toLowerCase().includes(lowerQuery) ||
            u.username.toLowerCase().includes(lowerQuery)
        );
    }
}

export const socialEngine = new SocialEngine();
