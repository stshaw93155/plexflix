/**
 * PLEXFLIX - Watch Party Logic
 */

import { getImageUrl, getMovieDetails, getTVDetails } from './api.js';
import { socialEngine } from './social-engine.js';
import { chatEngine } from './chat-engine.js';
import { isAuthenticated, getUserData } from './storage.js';
import { APP_CONFIG } from './config.js';

// State
let partyState = {
    movieId: null,
    mediaType: 'movie', // 'movie' or 'tv'
    isPlaying: false,
    currentTime: 0,
    duration: 7200, // Simulated 2 hours
    participants: [],
    updateInterval: null
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    // Check auth
    if (!isAuthenticated()) {
        window.location.href = APP_CONFIG.ROUTES.LANDING;
        return;
    }

    // Get params
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    const type = urlParams.get('type') || 'movie';

    if (!id) {
        alert('No content selected for Watch Party');
        window.location.href = APP_CONFIG.ROUTES.HOME;
        return;
    }

    partyState.movieId = id;
    partyState.mediaType = type;

    // Load content
    await loadContent(id, type);

    // Initialize Chat
    initChat();

    // Setup UI listeners
    setupEventListeners();

    // Start simulation loop
    startSimulation();
});

// Load Content
async function loadContent(id, type) {
    try {
        let details;
        if (type === 'movie') {
            details = await getMovieDetails(id);
        } else {
            details = await getTVDetails(id);
        }

        // Update UI
        const title = details.title || details.name;
        document.getElementById('movieTitle').textContent = title;
        document.title = `Watch Party: ${title} - PLEXFLIX`;

        const backdropUrl = getImageUrl(details.backdrop_path, 'original', 'backdrop');
        document.getElementById('videoPoster').src = backdropUrl;

        // Add meta tags
        const metaContainer = document.querySelector('.meta-tags');
        metaContainer.innerHTML = `
            <span class="tag">HD</span>
            <span class="tag">5.1</span>
            <span class="tag rating">${details.vote_average.toFixed(1)}</span>
            <span class="tag">${details.runtime || '45'} min</span>
        `;

        partyState.duration = (details.runtime || 120) * 60;

    } catch (error) {
        console.error('Error loading content:', error);
    }
}

// Initialize Chat
function initChat() {
    // Connect chat engine
    chatEngine.connect('party_' + partyState.movieId, (message) => {
        addMessageToChat(message);
    });

    // Add User as participant
    const user = getUserData();
    partyState.participants.push({
        id: 'me',
        name: user.name || 'You',
        avatar: null, // Default
        isHost: true
    });

    renderParticipants();
}

// Setup Event Listeners
function setupEventListeners() {
    // Tabs
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Deactivate all
            document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.sidebar-content').forEach(c => c.style.display = 'none');

            // Activate clicked
            tab.classList.add('active');
            const targetId = tab.dataset.tab + 'Tab';
            const target = document.getElementById(targetId);
            if (target) {
                target.style.display = targetId === 'chatTab' ? 'flex' : 'block'; // Flex for chat to handle scrolling/input area
            }
        });
    });

    // Playback Controls
    document.getElementById('startPartyBtn').addEventListener('click', togglePlay);
    document.getElementById('playPauseBtn').addEventListener('click', togglePlay);

    // Chat
    document.getElementById('sendMessageBtn').addEventListener('click', sendMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // Invite Modal
    document.getElementById('inviteFriendsBtn').addEventListener('click', openInviteModal);
    document.getElementById('closeInviteModal').addEventListener('click', closeInviteModal);
    document.getElementById('sendInvitesBtn').addEventListener('click', sendInvites);

    // Leave
    document.getElementById('leaveBtn').addEventListener('click', () => {
        if (confirm('Leave Watch Party?')) {
            window.location.href = APP_CONFIG.ROUTES.HOME;
        }
    });
}

// Playback Logic
function togglePlay() {
    partyState.isPlaying = !partyState.isPlaying;
    updatePlayButton();

    // System message
    chatEngine.sendSystemMessage(partyState.isPlaying ? 'Video started' : 'Video paused');
}

function updatePlayButton() {
    const icon = partyState.isPlaying ? 'ph-pause' : 'ph-play';
    const mainBtn = document.getElementById('startPartyBtn');

    document.getElementById('playPauseBtn').innerHTML = `<i class="ph-fill ${icon}"></i>`;

    if (partyState.isPlaying) {
        document.getElementById('playOverlay').style.display = 'none';

        // Simulating playback progress
        if (!partyState.updateInterval) {
            partyState.updateInterval = setInterval(() => {
                if (partyState.isPlaying) {
                    partyState.currentTime += 1;
                    updateProgressBar();
                }
            }, 1000);
        }
    } else {
        document.getElementById('playOverlay').style.display = 'flex';
        mainBtn.innerHTML = `<i class="ph-fill ${icon}"></i>`;
    }
}

function updateProgressBar() {
    const percent = (partyState.currentTime / partyState.duration) * 100;
    document.querySelector('.progress-fill').style.width = `${percent}%`;

    const currentStr = formatTime(partyState.currentTime);
    const totalStr = formatTime(partyState.duration);
    document.querySelector('.time-display').textContent = `${currentStr} / ${totalStr}`;
}

function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m < 10 && h > 0 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
}

// Chat Logic
function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    chatEngine.sendMessage(text);
    input.value = '';
}

function addMessageToChat(msg) {
    const chatContainer = document.getElementById('chatMessages');
    const isSystem = msg.type === 'system';

    const div = document.createElement('div');
    if (isSystem) {
        div.className = 'chat-system-message';
        div.textContent = msg.text;
    } else {
        div.className = 'chat-message';
        div.innerHTML = `
            <div class="message-avatar" style="background-color: ${stringToColor(msg.user)}">
                ${msg.user.charAt(0).toUpperCase()}
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="sender-name">${msg.user}</span>
                    <span class="message-time">${new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="message-bubble">${msg.text}</div>
            </div>
        `;
    }

    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Invite Logic
function openInviteModal() {
    const modal = document.getElementById('inviteModal');
    const list = document.getElementById('inviteList');
    list.innerHTML = ''; // Clear

    const friends = socialEngine.getFriends();
    friends.forEach(friend => {
        const div = document.createElement('div');
        div.className = 'friend-select-item';
        div.dataset.id = friend.id;
        div.innerHTML = `
            <img src="${friend.avatar}" alt="${friend.name}">
            <span>${friend.name}</span>
        `;
        div.onclick = () => div.classList.toggle('selected');
        list.appendChild(div);
    });

    modal.style.display = 'flex';
}

function closeInviteModal() {
    document.getElementById('inviteModal').style.display = 'none';
}

function sendInvites() {
    const selected = document.querySelectorAll('.friend-select-item.selected');
    const count = selected.length;

    if (count > 0) {
        chatEngine.sendSystemMessage(`You invited ${count} friends to the party`);

        // Simulate them joining after delay
        selected.forEach((el, index) => {
            const name = el.querySelector('span').textContent;
            setTimeout(() => {
                participantJoin(name);
            }, 3000 + (index * 2000));
        });
    }

    closeInviteModal();
}

// Simulation
function participantJoin(name) {
    partyState.participants.push({
        id: Date.now(),
        name: name,
        isHost: false
    });

    renderParticipants();
    chatEngine.sendSystemMessage(`${name} joined the party`);
}

function renderParticipants() {
    const container = document.getElementById('participantsList');
    container.innerHTML = '';

    partyState.participants.forEach(p => {
        const div = document.createElement('div');
        div.className = 'participant-item';
        div.innerHTML = `
            <div class="participant-avatar">
                <i class="ph-fill ph-user-circle"></i>
                <div class="status-dot online"></div>
            </div>
            <div class="participant-info">
                <span class="participant-name">${p.name}</span>
                <span class="participant-role">${p.isHost ? 'Host' : 'Viewer'}</span>
            </div>
        `;
        container.appendChild(div);
    });

    document.getElementById('participantCount').textContent = partyState.participants.length;
}

function startSimulation() {
    // Occasional random activity simulating network
}

// Helper
function stringToColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
}
