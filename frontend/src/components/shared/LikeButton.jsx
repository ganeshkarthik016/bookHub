import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { useSelector } from "react-redux";
import { toggleLike, isLiked as checkLikeStatus } from "../../services/like.service";
import useRequireLogin from "../../hooks/useRequireLogin";
import { plural } from "../../utils/format";

export default function LikeButton({ noteId, initialLikesCount = 0 }) {
    const { user: currentUser } = useSelector((state) => state.auth);
    
    const requireLogin = useRequireLogin();
    const [likesCount, setLikesCount] = useState(initialLikesCount);
    const [isLiked, setIsLiked] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLikesCount(initialLikesCount);
    }, [initialLikesCount]);

    useEffect(() => {
        const fetchLikeStatus = async () => {
            if (!currentUser) {
                setIsChecking(false);
                return;
            }
            try {
                const response = await checkLikeStatus(noteId);
                setIsLiked(response.liked);
            } catch {
                console.error("Failed to check like status");
            } finally {
                setIsChecking(false);
            }
        };

        fetchLikeStatus();
    }, [noteId, currentUser]);

    const onLikeClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!requireLogin("like this note")) return;

        setIsLoading(true);
        setIsLiked(!isLiked);
        setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));

        try {
            await toggleLike(noteId);
        } catch {
            setIsLiked(isLiked);
            setLikesCount((prev) => (isLiked ? prev + 1 : prev - 1));
            console.error("Failed to toggle like");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={onLikeClick}
            disabled={isLoading || isChecking}
            aria-pressed={isLiked}
            aria-label={`${isLiked ? "Unlike" : "Like"}, ${plural(likesCount, "like")}`}
            className={`flex h-10 items-center gap-2 rounded-lg px-3 font-semibold tabular-nums ${
                isLiked ? "bg-blue-100 text-blue-800" : "text-gray-600 hover:bg-gray-200 hover:text-gray-900"
            }`}
        >
            <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
            {likesCount}
        </button>
    );
}
