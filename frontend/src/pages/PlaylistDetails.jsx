import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, ArrowRight, Edit, Globe, Lock, LogOut, Trash2, UserPlus, Users, X } from "lucide-react";
import { getPlaylist, getPlaylistItems, deletePlaylist, toggleNoteInPlaylist, editPlaylist, editPlaylistItemOrder, getPlaylistMembers, leavePlaylist } from "../services/playlist.service";
import { Button, EmptyState, Input, Loading, ManageMembersModal, NoteCard, SharePlaylistModal } from "../components";
import { plural } from "../utils/format";

export default function PlaylistDetails() {
    const { playlistId } = useParams();
    const navigate = useNavigate();
    const { user: currentUser } = useSelector((state) => state.auth);
    const [playlist, setPlaylist] = useState(null);
    const [items, setItems] = useState([]);
    const [memberRole, setMemberRole] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isManageModalOpen, setIsManageModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [draft, setDraft] = useState({ name: "", shortNotes: "", isPrivate: false });

    useEffect(() => {
        const load = async () => {
            setIsLoading(true); setError("");
            try {
                const [data, itemData, members] = await Promise.all([getPlaylist(playlistId), getPlaylistItems(playlistId), currentUser?._id ? getPlaylistMembers(playlistId) : []]);
                setPlaylist(data); setItems((itemData || []).filter((item) => item.note));
                setDraft({ name: data.name, shortNotes: data.shortNotes || "", isPrivate: data.isPrivate });
                setMemberRole(members?.find((member) => member.user?._id === currentUser?._id)?.role || null);
            } catch (err) { setError(err.message || "Failed to load playlist."); }
            finally { setIsLoading(false); }
        };
        load();
    }, [playlistId, currentUser?._id]);

    const removeNote = async (noteId) => {
        if (!window.confirm("Remove this note from the playlist?")) return;
        try { await toggleNoteInPlaylist(playlistId, noteId); setItems((current) => current.filter((item) => item.note._id !== noteId)); }
        catch (err) { setActionError(err.message || "Failed to remove note."); }
    };
    const moveNote = async (index, direction) => {
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= items.length) return;
        const previous = items, next = [...items];
        [next[index], next[nextIndex]] = [next[nextIndex], next[index]]; setItems(next);
        try { await editPlaylistItemOrder(playlistId, next.map((item, order) => ({ _id: item._id, order: order + 1 }))); }
        catch (err) { setItems(previous); setActionError(err.message || "Could not save the new order."); }
    };
    const savePlaylist = async (event) => {
        event.preventDefault();
        if (!draft.name.trim()) return setActionError("Playlist name is required.");
        setIsSaving(true); setActionError("");
        try { const updated = await editPlaylist(playlistId, draft); setPlaylist((current) => ({ ...current, ...updated, owner: current.owner })); setIsEditing(false); }
        catch (err) { setActionError(err.message || "Failed to update playlist."); }
        finally { setIsSaving(false); }
    };
    const leave = async () => {
        if (!window.confirm("Leave this shared playlist?")) return;
        try { await leavePlaylist(playlistId); navigate("/playlists"); }
        catch (err) { setActionError(err.message || "Failed to leave playlist."); }
    };
    const deleteCurrent = async () => {
        if (!window.confirm("Delete this playlist and all its items? This cannot be undone.")) return;
        try { await deletePlaylist(playlistId); navigate("/playlists"); }
        catch (err) { setActionError(err.message || "Failed to delete playlist."); }
    };

    if (isLoading) return <Loading />;
    if (error || !playlist) return <EmptyState title="Playlist not found" description={error || "It may be private or deleted."} />;
    const isOwner = currentUser?._id === playlist.owner?._id;
    const canEditItems = isOwner || memberRole === "EDITOR";

    const quiet = { bgColor: "bg-gray-100 hover:bg-gray-200", textColor: "text-gray-800" };
    const PrivacyIcon = playlist.isPrivate ? Lock : Globe;

    return (
        <>
            {actionError && <p className="notice notice-error mb-4">{actionError}</p>}

            <div className="surface p-5 sm:p-6">
                {isEditing ? (
                    <form onSubmit={savePlaylist} className="max-w-2xl space-y-4">
                        <Input label="Name" maxLength={50} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                        <div>
                            <label htmlFor="playlist-notes" className="mb-1 block text-sm font-semibold text-gray-700">Description</label>
                            <textarea id="playlist-notes" value={draft.shortNotes} onChange={(e) => setDraft({ ...draft, shortNotes: e.target.value })} rows="3" className="field" />
                        </div>
                        <label className="flex items-center gap-2 text-gray-700">
                            <input type="checkbox" checked={draft.isPrivate} onChange={(e) => setDraft({ ...draft, isPrivate: e.target.checked })} /> Make this playlist private
                        </label>
                        <div className="flex gap-3">
                            <Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "Save"}</Button>
                            <Button {...quiet} onClick={() => setIsEditing(false)}>Cancel</Button>
                        </div>
                    </form>
                ) : (
                    <>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{playlist.name}</h1>
                        {playlist.shortNotes && <p className="mt-2 max-w-prose whitespace-pre-wrap wrap-anywhere text-gray-700">{playlist.shortNotes}</p>}
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-gray-600">
                            <span className="flex items-center gap-1.5"><PrivacyIcon className="h-4 w-4" /> {playlist.isPrivate ? "Private" : "Public"}</span>
                            <Link to={`/profile/${playlist.owner?.userName}`} className="link wrap-anywhere">@{playlist.owner?.userName}</Link>
                            <span>{plural(items.length, "note")}</span>
                        </div>
                        <div className="mt-5 flex flex-wrap gap-2 empty:hidden">
                            {isOwner && (
                                <>
                                    <Button onClick={() => setIsShareModalOpen(true)}><UserPlus className="h-4 w-4" /> Share</Button>
                                    <Button {...quiet} onClick={() => setIsManageModalOpen(true)}><Users className="h-4 w-4" /> Members</Button>
                                    <Button {...quiet} onClick={() => setIsEditing(true)}><Edit className="h-4 w-4" /> Edit</Button>
                                    <Button {...quiet} textColor="text-red-700" onClick={deleteCurrent}><Trash2 className="h-4 w-4" /> Delete</Button>
                                </>
                            )}
                            {!isOwner && memberRole && <Button {...quiet} onClick={leave}><LogOut className="h-4 w-4" /> Leave</Button>}
                        </div>
                    </>
                )}
            </div>

            <div className="mt-6">
                {items.length === 0 ? (
                    <EmptyState title="This playlist is empty" description="Open a note and save it to this playlist." />
                ) : (
                    <ol className="card-grid">
                        {items.map((item, index) => (
                            <li key={item._id} className="flex min-w-0 flex-col gap-1">
                                <div className="flex flex-1 *:flex-1"><NoteCard note={item.note} /></div>
                                {canEditItems && (
                                    <div className="flex justify-end">
                                        <button type="button" onClick={() => moveNote(index, -1)} disabled={index === 0} aria-label={`Move ${item.note.title} earlier`} className="icon-button"><ArrowLeft className="h-4 w-4" /></button>
                                        <button type="button" onClick={() => moveNote(index, 1)} disabled={index === items.length - 1} aria-label={`Move ${item.note.title} later`} className="icon-button"><ArrowRight className="h-4 w-4" /></button>
                                        <button type="button" onClick={() => removeNote(item.note._id)} aria-label={`Remove ${item.note.title} from this playlist`} className="icon-button"><X className="h-4 w-4" /></button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ol>
                )}
            </div>

            <SharePlaylistModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} playlistId={playlistId} />
            <ManageMembersModal isOpen={isManageModalOpen} onClose={() => setIsManageModalOpen(false)} playlistId={playlistId} />
        </>
    );
}
