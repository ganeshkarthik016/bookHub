import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageSquare, Users } from "lucide-react";
import { getUserLikes } from "../services/like.service";
import { getMyComments } from "../services/comment.service";
import { getMyFriends } from "../services/follow.service";
import { Avatar, EmptyState, Loading, NoteCard, PageHeader, Tabs } from "../components";

export default function Activity() {
    const [tab, setTab] = useState("likes");
    const [data, setData] = useState({ likes: [], comments: [], friends: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const [likes, comments, friends] = await Promise.all([
                    getUserLikes({ page: 1, limit: 50 }),
                    getMyComments(1, 50),
                    getMyFriends(1)
                ]);
                setData({ likes: likes?.notes || [], comments: comments?.comments || [], friends: friends?.friends || [] });
            } catch (err) {
                setError(err.message || "Could not load your activity.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const tabs = [
        { id: "likes", name: "Liked notes", icon: Heart },
        { id: "comments", name: "My comments", icon: MessageSquare },
        { id: "friends", name: "Friends", icon: Users },
    ];

    const renderList = () => {
        if (tab === "likes") {
            if (!data.likes.length) return <EmptyState icon={Heart} title="No liked notes" description="Notes you like will appear here." />;
            return <div className="card-grid">{data.likes.map((note) => <NoteCard key={note._id} note={note} />)}</div>;
        }
        if (tab === "comments") {
            if (!data.comments.length) return <EmptyState icon={MessageSquare} title="No comments yet" description="Comments you write on notes will appear here." />;
            return (
                <ul className="space-y-3">
                    {data.comments.map((comment) => (
                        <li key={comment._id} className="surface p-4">
                            <p className="wrap-anywhere text-gray-900">{comment.text}</p>
                            {comment.note ? (
                                <Link to={`/notes/${comment.note._id}`} className="link mt-2 inline-block text-sm wrap-anywhere">{comment.note.title}</Link>
                            ) : (
                                <p className="mt-2 text-sm text-gray-600">This note was deleted</p>
                            )}
                        </li>
                    ))}
                </ul>
            );
        }
        if (!data.friends.length) return <EmptyState icon={Users} title="No friends yet" description="People you follow who also follow you will appear here." />;
        return (
            <div className="card-grid">
                {data.friends.map((friend) => (
                    <Link key={friend._id} to={`/profile/${friend.userName}`} className="surface flex min-w-0 items-center gap-3 p-4">
                        <Avatar user={friend} />
                        <span className="truncate font-bold text-gray-900">@{friend.userName}</span>
                    </Link>
                ))}
            </div>
        );
    };

    return (
        <>
            <PageHeader title="My activity" />
            <Tabs label="Activity" tabs={tabs} active={tab} onChange={setTab} />
            <div className="mt-6">
                {loading ? <Loading /> : error ? <p className="notice notice-error">{error}</p> : renderList()}
            </div>
        </>
    );
}
