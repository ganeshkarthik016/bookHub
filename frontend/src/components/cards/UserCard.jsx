import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import FollowButton from "../shared/FollowButton.jsx";
import Avatar from "../ui/Avatar.jsx";
import { plural } from "../../utils/format.js";

export default function UserCard({ user }) {
    const currentUserId = useSelector((state) => state.auth.user?._id);

    return (
        <div className="surface flex items-center justify-between gap-3 p-4">
            <Link to={`/profile/${user.userName}`} className="flex min-w-0 items-center gap-3 rounded">
                <Avatar user={user} size="md" />
                <span className="min-w-0">
                    <span className="block truncate font-bold text-gray-900">{user.userFullName || user.userName}</span>
                    <span className="block truncate text-sm text-gray-600">@{user.userName}</span>
                    {user.mutualFriends > 0 && <span className="block text-sm text-gray-600">{plural(user.mutualFriends, "mutual friend")}</span>}
                </span>
            </Link>
            {currentUserId !== user._id && <FollowButton userId={user._id} initialIsFollowing={user.isFollowing} />}
        </div>
    );
}
