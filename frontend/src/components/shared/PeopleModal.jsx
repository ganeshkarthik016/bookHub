import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../ui/Modal";
import Avatar from "../ui/Avatar";
import Loading from "../ui/Loading";
import { getFollowers, getFollowing } from "../../services/follow.service";
import { getNoteLikes } from "../../services/like.service";

export default function PeopleModal({ isOpen, onClose, mode, userId, noteId }) {
    const [people, setPeople] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const title = mode === "followers" ? "Followers" : mode === "following" ? "Following" : "People who liked this note";
    useEffect(() => { if (!isOpen) return; const load = async () => { setLoading(true); setError(""); try { if (mode === "followers") { const data = await getFollowers(userId); setPeople((data?.followers || []).map((item) => item.follower)); } else if (mode === "following") { const data = await getFollowing(userId); setPeople((data?.following || []).map((item) => item.following)); } else { const data = await getNoteLikes(noteId); setPeople([...(data?.following || []), ...(data?.others || [])].map((item) => item.user)); } } catch (err) { setError(err.message || "Could not load this list."); } finally { setLoading(false); } }; load(); }, [isOpen, mode, userId, noteId]);
    return <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md"><div className="space-y-1">{loading ? <Loading className="py-8" /> : error ? <p className="notice notice-error">{error}</p> : people.length ? people.filter(Boolean).map((person) => <Link key={person._id} to={`/profile/${person.userName}`} onClick={onClose} className="flex min-w-0 items-center gap-3 rounded-lg p-2 hover:bg-gray-100"><Avatar user={person} /><span className="min-w-0"><span className="block truncate font-bold text-gray-900">{person.userFullName || person.userName}</span><span className="block truncate text-sm text-gray-600">@{person.userName}</span></span></Link>) : <p className="py-8 text-center text-gray-600">No one yet.</p>}</div></Modal>;
}
