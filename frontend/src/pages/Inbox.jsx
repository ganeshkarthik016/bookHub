import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckCheck, Bell } from "lucide-react";
import { useSocket } from "../context/SocketContext";
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification } from "../services/notification.service";
import { markNotificationRead, markAllNotificationsRead, removeNotification, addNotification } from "../store/slices/notificationSlice";
import { Button, EmptyState, Loading, NotificationCard, PageHeader } from "../components";

export default function Inbox() {
    const dispatch = useDispatch();
    const { socket } = useSocket();
    const { unreadCount } = useSelector((state) => state.notifications);
    
    const [notifications, setLocalNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    useEffect(() => {
        if (!socket) return;

        const handleNewNotification = (newNotification) => {

            dispatch(addNotification(newNotification));
            setLocalNotifications((prev) => [newNotification, ...prev]);
        };
        socket.on("new_notification", handleNewNotification);

        return () => {
            socket.off("new_notification", handleNewNotification);
        };
    }, [socket, dispatch]);

    useEffect(() => {
        const fetchInbox = async () => {
            setIsLoading(true);
            try {
                const data = await getNotifications(1, 20);
                if (data && Array.isArray(data)) {
                    setLocalNotifications(data);
                    setHasMore(data.length === 20); 
                }
            } catch {
                console.error("Failed to load inbox");
            } finally {
                setIsLoading(false);
            }
        };

        fetchInbox();
    }, []);

    const handleMarkAsRead = async (id) => {
        // Optimistic UI updates
        setLocalNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        dispatch(markNotificationRead(id)); // Keep header dropdown in sync
        try {
            await markNotificationAsRead(id);
        } catch {
            console.error("Error marking read");
        }
    };

    const handleMarkAllAsRead = async () => {
        setLocalNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        dispatch(markAllNotificationsRead());
        try {
            await markAllNotificationsAsRead();
        } catch {
            console.error("Error marking all read");
        }
    };

    const handleDelete = async (id) => {
        setLocalNotifications(prev => prev.filter(n => n._id !== id));
        dispatch(removeNotification(id));
        try {
            await deleteNotification(id);
        } catch {
            console.error("Error deleting notification");
        }
    };

    const loadMore = async () => {
        const nextPage = page + 1;
        try {
            const data = await getNotifications(nextPage, 20);
            if (data && Array.isArray(data)) {
                setLocalNotifications(prev => [...prev, ...data]);
                setPage(nextPage);
                setHasMore(data.length === 20);
            }
        } catch {
            console.error("Error loading more");
        }
    };

    return (
        <div className="mx-auto max-w-3xl">
            <PageHeader title="Inbox">
                <Button onClick={handleMarkAllAsRead} disabled={unreadCount === 0} bgColor="bg-white hover:bg-gray-200" textColor="text-gray-800">
                    <CheckCheck className="h-4 w-4" /> Mark all as read
                </Button>
            </PageHeader>

            {isLoading ? (
                <Loading />
            ) : notifications.length === 0 ? (
                <EmptyState 
                    icon={Bell}
                    title="You're all caught up"
                    description="Likes, comments and follows will appear here." 
                />
            ) : (
                <div className="flex flex-col gap-2">
                    {notifications.map((notif) => (
                        <NotificationCard 
                            key={notif._id} 
                            notification={notif} 
                            onMarkAsRead={handleMarkAsRead}
                            onDelete={handleDelete}
                        />
                    ))}

                    {hasMore && (
                        <button
                            onClick={loadMore}
                            className="mt-4 rounded-lg bg-white py-3 font-semibold text-gray-800 shadow-sm hover:bg-gray-50"
                        >
                            Load older notifications
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}