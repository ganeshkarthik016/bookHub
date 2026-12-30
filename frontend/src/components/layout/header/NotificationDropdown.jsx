import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { useSocket } from "../../../context/SocketContext";
import { 
    getUnreadNotifications, 
    getUnreadCount,
    markNotificationAsRead, 
    markAllNotificationsAsRead,
    deleteNotification 
} from "../../../services/notification.service";
import {
    setNotifications,
    setUnreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    removeNotification,
    addNotification
} from "../../../store/slices/notificationSlice";
import useClickOutside from "../../../hooks/useClickOutside.js";
import NotificationCard from "../../cards/NotificationCard";

export default function NotificationDropdown() {
    const dispatch = useDispatch();
    const { socket } = useSocket();
    const { notifications, unreadCount } = useSelector((state) => state.notifications);
    
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!socket) return;

        const handleNewNotification = (newNotification) => {
            dispatch(addNotification(newNotification));
        };

        socket.on("new_notification", handleNewNotification);

        return () => {
            socket.off("new_notification", handleNewNotification);
        };
    }, [socket, dispatch]);

    useEffect(() => {
        const fetchInitialNotifications = async () => {
            setIsLoading(true);
            try {
                const data = await getUnreadNotifications(1, 20);
                if (data) dispatch(setNotifications(data));
            } catch {
                console.error("Failed to fetch notifications");
            } finally {
                setIsLoading(false);
            }
        };
        fetchInitialNotifications();
    }, [dispatch]);

    useEffect(() => {
        getUnreadCount().then((data) => dispatch(setUnreadCount(data?.count || 0))).catch(() => {});
    }, [dispatch]);

    useClickOutside(dropdownRef, () => setIsOpen(false));

    const handleMarkAsRead = async (notificationId) => {
        dispatch(markNotificationRead(notificationId));
        try {
            await markNotificationAsRead(notificationId);
        } catch {
            console.error("Failed to mark as read");
        }
    };

    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0) return;
        dispatch(markAllNotificationsRead());
        try {
            await markAllNotificationsAsRead();
        } catch {
            console.error("Failed to mark all as read");
        }
    };

    const handleDelete = async (notificationId) => {
        dispatch(removeNotification(notificationId));
        try {
            await deleteNotification(notificationId);
        } catch {
            console.error("Failed to delete notification");
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} new` : "Notifications"}
                className="icon-button relative"
            >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 min-w-5 rounded-full bg-blue-700 px-1 text-center text-xs leading-5 font-bold text-white tabular-nums">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="animate-pop fixed inset-x-3 top-16 z-50 rounded-xl bg-white shadow-lg sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:w-96">
                    <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-2">
                        <h2 className="font-bold text-gray-900">Notifications</h2>
                        <button type="button" onClick={handleMarkAllAsRead} disabled={unreadCount === 0} className="link text-sm">
                            Mark all as read
                        </button>
                    </div>

                    <div className="max-h-[60svh] space-y-1 overflow-y-auto overscroll-contain px-2">
                        {isLoading ? (
                            <p className="py-8 text-center text-gray-600">Loading...</p>
                        ) : notifications.length > 0 ? (
                            notifications.map((notification) => (
                                <NotificationCard
                                    key={notification._id}
                                    notification={notification}
                                    onMarkAsRead={handleMarkAsRead}
                                    onDelete={handleDelete}
                                />
                            ))
                        ) : (
                            <p className="py-8 text-center text-gray-600">You&apos;re all caught up.</p>
                        )}
                    </div>

                    <div className="p-3 text-center">
                        <Link to="/inbox" onClick={() => setIsOpen(false)} className="link text-sm">Open inbox</Link>
                    </div>
                </div>
            )}
        </div>
    );
}
