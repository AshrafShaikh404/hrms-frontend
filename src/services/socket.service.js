import { io } from "socket.io-client";

let socket;

/**
 * Connect to Socket.IO server with Firebase token
 */
export const connectSocket = (token) => {
    if (socket?.connected) return socket;

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

    console.log("[Socket] Connecting to:", API_URL);

    socket = io(API_URL, {
        auth: { token },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
    });

    socket.on("connect", () => {
        console.log("[Socket] Connected to server");
    });

    socket.on("connect_error", (err) => {
        console.error("[Socket] Connection error:", err.message);
    });

    socket.on("disconnect", (reason) => {
        console.warn("[Socket] Disconnected:", reason);
    });

    return socket;
};

/**
 * Disconnect socket
 */
export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

/**
 * Get the current socket instance
 */
export const getSocket = () => socket;
