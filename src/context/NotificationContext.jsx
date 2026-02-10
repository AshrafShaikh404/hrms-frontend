import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { connectSocket, disconnectSocket } from '../services/socket.service';
import toast from 'react-hot-toast';

const NotificationContext = createContext();

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchNotifications = useCallback(async () => {
        if (!user) return;
        try {
            setLoading(true);
            const res = await api.get('/notifications');
            if (res.success) {
                setNotifications(res.data);
                setUnreadCount(res.unreadCount);
            }
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    const markAsRead = async (id) => {
        try {
            // Optimistic update
            const updated = notifications.map(n => n._id === id ? { ...n, isRead: true } : n);
            setNotifications(updated);
            setUnreadCount(prev => Math.max(0, prev - 1));

            await api.put(`/notifications/${id}/read`);
        } catch (error) {
            console.error("Failed to mark as read", error);
            // Revert if needed, but for now generic error log
        }
    };

    const markAllAsRead = async () => {
        try {
            const updated = notifications.map(n => ({ ...n, isRead: true }));
            setNotifications(updated);
            setUnreadCount(0);

            await api.put('/notifications/read-all');
        } catch (error) {
            console.error("Failed to mark all as read", error);
        }
    };

    const clearNotifications = async () => {
        try {
            setNotifications([]);
            setUnreadCount(0);
            await api.delete('/notifications/clear');
        } catch (error) {
            console.error("Failed to clear notifications", error);
        }
    };

    // Real-time Socket Integration
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (user && token) {
            const socket = connectSocket(token);

            socket.on("notification:new", (notification) => {
                console.log("[Socket] New notification received:", notification);
                setNotifications(prev => [notification, ...prev]);
                setUnreadCount(prev => prev + 1);

                // Show a mini toast for better UX
                toast.success(notification.title || "New Notification", {
                    duration: 4000,
                    position: 'top-right',
                    icon: '🔔'
                });
            });

            return () => {
                socket.off("notification:new");
                disconnectSocket();
            };
        }
    }, [user]);

    // Polling for new notifications every 30 seconds (Fallback)
    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 300000); // Increased interval now that we have sockets
            return () => clearInterval(interval);
        } else {
            setNotifications([]);
            setUnreadCount(0);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    return (
        <NotificationContext.Provider value={{
            notifications,
            unreadCount,
            markAsRead,
            markAllAsRead,
            clearNotifications,
            fetchNotifications,
            loading
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
