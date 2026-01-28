/**
 * PLEXFLIX - Mock Data for Social Features
 */

export const MOCK_USERS = [
    {
        id: 'user_1',
        name: 'Sarah Jenkins',
        username: 'sarah_j',
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=random',
        isInfluencer: true,
        isVerified: true,
        followers: 12500,
        following: 120,
        bio: 'Movie critic and popcorn enthusiast 🍿 | Live every Friday!',
        online: true
    },
    {
        id: 'user_2',
        name: 'Mike Chen',
        username: 'mike_movies',
        avatar: 'https://ui-avatars.com/api/?name=Mike+Chen&background=random',
        isInfluencer: false,
        isVerified: false,
        followers: 45,
        following: 200,
        bio: 'Sci-fi lover.',
        online: false
    },
    {
        id: 'user_3',
        name: 'Jessica Alba',
        username: 'jess_watch',
        avatar: 'https://ui-avatars.com/api/?name=Jessica+Alba&background=random',
        isInfluencer: true,
        isVerified: true,
        followers: 89000,
        following: 15,
        bio: 'Official mock account for demo purposes.',
        online: true
    },
    {
        id: 'user_4',
        name: 'Tom Hollander',
        username: 'tom_h',
        avatar: 'https://ui-avatars.com/api/?name=Tom+Hollander&background=random',
        isInfluencer: false,
        isVerified: false,
        followers: 12,
        following: 50,
        bio: 'Just here for the thrillers.',
        online: true
    },
    {
        id: 'user_5',
        name: 'Film Buff 99',
        username: 'filmbuff99',
        avatar: 'https://ui-avatars.com/api/?name=Film+Buff&background=random',
        isInfluencer: true,
        isVerified: false,
        followers: 1500,
        following: 800,
        bio: 'I watch everything so you don\'t have to.',
        online: false
    }
];

export const MOCK_CHATS = [
    {
        id: 'chat_1',
        senderId: 'user_1',
        text: 'Has anyone seen the new Marvel movie yet?',
        timestamp: Date.now() - 3600000,
        likes: 5
    },
    {
        id: 'chat_2',
        senderId: 'user_2',
        text: 'Yes! It was amazing.',
        timestamp: Date.now() - 3500000,
        likes: 2
    }
];
