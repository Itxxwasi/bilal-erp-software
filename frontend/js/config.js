// API Configuration
const API_CONFIG = {
    baseURL: 'http://localhost:5000/api/v1',
    timeout: 30000,
};

// Socket.IO Configuration
const SOCKET_CONFIG = {
    url: 'http://localhost:5000',
    options: {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
    },
};

