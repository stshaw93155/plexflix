/**
 * PLEXFLIX - Chat Engine
 * Handles real-time chat simulation for Watch Parties and Live Streams
 */

class ChatEngine {
    constructor() {
        this.listeners = [];
        this.messages = [];
        this.isSimulating = false;
    }

    // Connect to a "room" (watch party or stream)
    connect(roomId, onMessageCallback) {
        this.roomId = roomId;
        this.listeners.push(onMessageCallback);
        this.loadHistory();

        // Start simulation of incoming messages
        this.simulating = true;
        this.simulateIncomingMessages();
    }

    disconnect() {
        this.simulating = false;
        this.listeners = [];
    }

    sendMessage(text, type = 'text', metadata = {}) {
        const user = JSON.parse(localStorage.getItem('plexflix_user_data')) || { name: 'You' };

        const message = {
            id: Date.now(),
            sender: user.name,
            senderId: 'current_user',
            text,
            type, // 'text', 'superchat', 'system'
            timestamp: Date.now(),
            ...metadata
        };

        this.messages.push(message);
        this.broadcast(message);
        return message;
    }

    sendSuperChat(amount, text) {
        return this.sendMessage(text, 'superchat', { amount, color: this.getSuperChatColor(amount) });
    }

    broadcast(message) {
        this.listeners.forEach(cb => cb(message));
    }

    loadHistory() {
        // Mock history
        const history = [
            { id: 1, sender: 'System', text: 'Welcome to the chat!', type: 'system', timestamp: Date.now() - 10000 }
        ];
        history.forEach(msg => this.broadcast(msg));
    }

    simulateIncomingMessages() {
        if (!this.simulating) return;

        const randomInterval = Math.random() * 5000 + 2000; // 2-7 seconds

        setTimeout(() => {
            if (!this.simulating) return;

            const randomMsgs = [
                "This scene is amazing!",
                "LOL 😂",
                "Wait, what happened?",
                "I love this part.",
                "Who is that actor?",
                "Can't believe he did that!",
                "❤️ ❤️ ❤️"
            ];

            const randomUser = ['Sarah', 'Mike', 'Tom', 'Jess', 'FilmFan'][Math.floor(Math.random() * 5)];
            const text = randomMsgs[Math.floor(Math.random() * randomMsgs.length)];

            const msg = {
                id: Date.now(),
                sender: randomUser,
                senderId: `mock_${randomUser}`,
                text,
                type: 'text',
                timestamp: Date.now()
            };

            this.messages.push(msg);
            this.broadcast(msg);

            this.simulateIncomingMessages();
        }, randomInterval);
    }

    getSuperChatColor(amount) {
        if (amount >= 100) return 'linear-gradient(90deg, #e62117, #7e0c06)'; // Red (High)
        if (amount >= 50) return 'linear-gradient(90deg, #c2185b, #880e4f)'; // Pink
        if (amount >= 20) return 'linear-gradient(90deg, #f57f17, #f57f17)'; // Orange
        if (amount >= 10) return 'linear-gradient(90deg, #00bfa5, #00695c)'; // Teal
        return 'linear-gradient(90deg, #1565c0, #0d47a1)'; // Blue (Low)
    }
}

export const chatEngine = new ChatEngine();
