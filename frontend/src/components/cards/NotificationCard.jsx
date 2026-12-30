import { Heart, MessageCircle, UserPlus, ListMusic, Info } from "lucide-react";
import { formatDate } from "../../utils/format.js";

const icons = {
    LIKE: Heart,
    COMMENT: MessageCircle,
    FOLLOW: UserPlus,
    PLAYLIST_SHARED: ListMusic,
    PLAYLIST_ROLE_UPDATED: ListMusic,
    PLAYLIST_REMOVED: ListMusic,
};

export default function NotificationCard({ notification, onMarkAsRead, onDelete }) {
    const Icon = icons[notification.type] || Info;

    return (
        <div className={`flex items-start gap-3 rounded-xl p-4 ${notification.isRead ? "bg-white" : "bg-blue-50"}`}>
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
            <div className="min-w-0 flex-1">
                <p className="text-gray-800 wrap-anywhere">
                    <span className="font-bold text-gray-900">{notification.sender?.userName || "Someone"}</span> {notification.message}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                    {!notification.isRead && <span className="font-semibold text-blue-700">New</span>}
                    <span>{formatDate(notification.createdAt)}</span>
                    {!notification.isRead && (
                        <button type="button" onClick={() => onMarkAsRead(notification._id)} className="link">Mark as read</button>
                    )}
                    <button type="button" onClick={() => onDelete(notification._id)} className="rounded font-semibold text-gray-600 hover:text-red-700">Delete</button>
                </div>
            </div>
        </div>
    );
}
