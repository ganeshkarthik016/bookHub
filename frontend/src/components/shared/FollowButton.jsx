import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { toggleFollow, isFollowing as checkFollowStatus } from "../../services/follow.service"; 
import useRequireLogin from "../../hooks/useRequireLogin";
import Button from "../ui/Button";

export default function FollowButton({ userId, initialIsFollowing = false, className = "" }) {
    const { user: currentUser } = useSelector((state) => state.auth);
    
    const requireLogin = useRequireLogin();
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
    const [isLoading, setIsLoading] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            if (!currentUser || currentUser._id === userId) {
                setIsChecking(false);
                return;
            }
            try {
                const response = await checkFollowStatus(userId);
                setIsFollowing(response.isFollowing); 
            } catch {
                console.error("Failed to check follow status");
            } finally {
                setIsChecking(false);
            }
        };

        fetchStatus();
    }, [userId, currentUser]);

    const handleToggle = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!requireLogin("follow people")) return;
        
        setIsLoading(true);
        setIsFollowing(!isFollowing); 
        
        try {
            await toggleFollow(userId);
        } catch {
            setIsFollowing(isFollowing); 
            console.error("Failed to toggle follow");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Button
            onClick={handleToggle}
            disabled={isLoading || isChecking}
            bgColor={isFollowing ? "bg-gray-100 hover:bg-gray-200" : "bg-blue-100 hover:bg-blue-200"}
            textColor={isFollowing ? "text-gray-800" : "text-blue-800"}
            className={`min-w-24 px-3 py-1.5 text-sm ${className}`}
        >
            {isFollowing ? "Following" : "Follow"}
        </Button>
    );
}
