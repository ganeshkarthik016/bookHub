import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getSuggestions } from "../../../services/follow.service.js";
import FollowButton from "../../shared/FollowButton.jsx";
import Avatar from "../../ui/Avatar.jsx";
import { plural } from "../../../utils/format.js";

export default function RightSidebar() {
    const [suggestions, setSuggestions] = useState([]);

    useEffect(() => {
        getSuggestions(1)
            .then((data) => Array.isArray(data) && setSuggestions(data))
            .catch((error) => console.error("Failed to load suggestions", error));
    }, []);

    if (!suggestions.length) return null;

    return (
        <aside className="hidden w-72 shrink-0 overflow-y-auto py-8 pr-6 xl:block">
            <h2 className="mb-4 font-bold text-gray-900">People you may know</h2>
            <ul className="space-y-4">
                {suggestions.map((suggestion) => (
                    <li key={suggestion._id} className="flex items-center justify-between gap-3">
                        <Link to={`/profile/${suggestion.user.userName}`} className="flex min-w-0 items-center gap-3 rounded">
                            <Avatar user={suggestion.user} />
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-bold text-gray-900">{suggestion.user.userName}</span>
                                <span className="block truncate text-sm text-gray-600">{plural(suggestion.mutualFriends, "mutual friend")}</span>
                            </span>
                        </Link>
                        <FollowButton userId={suggestion._id} />
                    </li>
                ))}
            </ul>
        </aside>
    );
}
