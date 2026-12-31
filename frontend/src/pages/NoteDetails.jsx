import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Loader2, Download, BookmarkPlus, Edit, Trash2, Users } from "lucide-react";
import { getCurrentNote, downloadNote, updateNoteDetails, updateNoteFiles, deleteNote } from "../services/note.service";
import { openModal } from "../store/slices/uiSlice";
import { setCurrentNote } from "../store/slices/noteSlice"; 
import { AskClaudeButton, Avatar, Button, CommentSection, EmptyState, FollowButton, Input, LikeButton, Loading, PeopleModal, SaveToPlaylistModal } from "../components";
import useRequireLogin from "../hooks/useRequireLogin";
import { formatDate, plural } from "../utils/format";

export default function NoteDetails() {
    const { noteId } = useParams();
    const dispatch = useDispatch();
    const { user: currentUser } = useSelector((state) => state.auth);
    const requireLogin = useRequireLogin();
    
    const [note, setNote] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [saveError, setSaveError] = useState("");
    const [isDownloading, setIsDownloading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editData, setEditData] = useState({ title: "", description: "", tags: "", isPrivate: false });
    const [pdfFile, setPdfFile] = useState(null);
    const [coverImage, setCoverImage] = useState(null);
    const [showLikes, setShowLikes] = useState(false);

    useEffect(() => {
        const fetchNote = async () => {
            setIsLoading(true);
            setError("");
            try {
                const data = await getCurrentNote(noteId);
                setNote(data);
                setEditData({ title: data.title, description: data.description || "", tags: (data.tags || []).join(", "), isPrivate: data.isPrivate });
                // Dispatch to Redux so the rest of the app knows what note we are looking at!
                dispatch(setCurrentNote(data)); 
            } catch (err) {
                setError(err.message || "Failed to load note details.");
            } finally {
                setIsLoading(false);
            }
        };

        if (noteId) fetchNote();
    }, [noteId, dispatch]);

    const handleDownload = async () => {
        if (!requireLogin("download this note")) return;
        setIsDownloading(true);
        try {
            const data = await downloadNote(noteId);
            
            if (data?.downloadUrl) {
                // FIXED: Just open the secure URL without the fl_attachment hack
                window.open(data.downloadUrl, "_blank");
                setNote(prev => ({ ...prev, downloads: prev.downloads + 1 }));
            }
        } catch {
            console.error("Failed to download note");
        } finally {
            setIsDownloading(false);
        }
    };

    const handleSave = async (event) => {
        event.preventDefault();
        if (!editData.title.trim()) return setSaveError("Note title is required.");
        setIsSaving(true);
        setSaveError("");
        try {
            const updated = await updateNoteDetails(noteId, editData);
            let nextNote = { ...note, ...updated, owner: note.owner };
            if (pdfFile || coverImage) {
                const files = new FormData();
                if (pdfFile) files.append("pdf", pdfFile);
                if (coverImage) files.append("coverImage", coverImage);
                nextNote = { ...nextNote, ...(await updateNoteFiles(noteId, files)), owner: note.owner };
            }
            setNote(nextNote);
            setPdfFile(null); setCoverImage(null);
            setIsEditing(false);
        } catch (err) { setSaveError(err.message || "Failed to update note."); }
        finally { setIsSaving(false); }
    };

    const handleDelete = async () => {
        if (!window.confirm("Delete this note? You can't undo this.")) return;
        try { await deleteNote(noteId); window.location.assign("/notes"); }
        catch (err) { setSaveError(err.message || "Failed to delete note."); setIsEditing(true); }
    };

    if (isLoading) {
        return (
            <Loading />
        );
    }

    if (error || !note) {
        return (
            <div className="mt-10">
                <EmptyState 
                    title="Note not found" 
                    description={error || "This note might be private or deleted."} 
                />
            </div>
        );
    }

    const isOwner = currentUser?._id === note.owner?._id;
    const canAskAi = !["EMPTY", "FAILED"].includes(note.textStatus);

    return (
        <>
            <div className="surface mb-5 p-5 sm:p-6">
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{note.title}</h1>
                {note.description && <p className="mt-2 max-w-prose whitespace-pre-wrap wrap-anywhere text-gray-700">{note.description}</p>}
                {note.tags?.length > 0 && (
                    <p className="mt-2 wrap-anywhere text-gray-600">{note.tags.map((tag) => `#${tag}`).join(" ")}</p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link to={`/profile/${note.owner?.userName}`} className="flex min-w-0 items-center gap-3 rounded">
                            <Avatar user={note.owner} />
                            <span className="min-w-0">
                                <span className="block truncate font-bold text-gray-900">{note.owner?.userFullName || note.owner?.userName}</span>
                                <span className="block truncate text-sm text-gray-600">@{note.owner?.userName}</span>
                            </span>
                        </Link>
                        {!isOwner && <FollowButton userId={note.owner?._id} initialIsFollowing={note.owner?.isFollowing} />}
                    </div>
                    <p className="flex flex-wrap gap-x-4 text-sm text-gray-600">
                        <span>{plural(note.views, "view")}</span>
                        <span>{plural(note.downloads, "download")}</span>
                        <span>{formatDate(note.createdAt)}</span>
                    </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                    <Button onClick={handleDownload} disabled={isDownloading}>
                        {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download PDF
                    </Button>
                    <LikeButton noteId={note._id} initialIsLiked={note.isLiked} initialLikesCount={note.likesCount} />
                    <button type="button" onClick={() => requireLogin("see who liked this") && setShowLikes(true)} aria-label="People who liked this" className="icon-button"><Users className="h-5 w-5" /></button>
                    <button type="button" onClick={() => requireLogin("save this note") && dispatch(openModal("SAVE_TO_PLAYLIST"))} aria-label="Save to playlist" className="icon-button"><BookmarkPlus className="h-5 w-5" /></button>
                    {isOwner && (
                        <>
                            <button type="button" onClick={() => setIsEditing((value) => !value)} aria-label="Edit note" aria-expanded={isEditing} className="icon-button"><Edit className="h-5 w-5" /></button>
                            <button type="button" onClick={handleDelete} aria-label="Delete note" className="icon-button hover:text-red-700!"><Trash2 className="h-5 w-5" /></button>
                        </>
                    )}
                </div>

                {isEditing && (
                    <form onSubmit={handleSave} className="mt-5 space-y-4 rounded-xl bg-gray-100 p-4">
                        {saveError && <p className="notice notice-error">{saveError}</p>}
                        <Input label="Title" value={editData.title} onChange={(e) => setEditData({ ...editData, title: e.target.value })} />
                        <div>
                            <label htmlFor="note-description" className="mb-1 block text-sm font-semibold text-gray-700">Description</label>
                            <textarea id="note-description" value={editData.description} onChange={(e) => setEditData({ ...editData, description: e.target.value })} rows="3" className="field" />
                        </div>
                        <Input label="Tags, separated by commas" value={editData.tags} onChange={(e) => setEditData({ ...editData, tags: e.target.value })} />
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="min-w-0 text-sm font-semibold text-gray-700">Replace PDF<input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files[0])} className="mt-1 block w-full font-normal" /></label>
                            <label className="min-w-0 text-sm font-semibold text-gray-700">Replace cover image<input type="file" accept="image/*" onChange={(e) => setCoverImage(e.target.files[0])} className="mt-1 block w-full font-normal" /></label>
                        </div>
                        <label className="flex items-center gap-2 text-gray-700"><input type="checkbox" checked={editData.isPrivate} onChange={(e) => setEditData({ ...editData, isPrivate: e.target.checked })} /> Make this note private</label>
                        <div className="flex gap-3">
                            <Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "Save changes"}</Button>
                            <Button bgColor="bg-white hover:bg-gray-200" textColor="text-gray-800" onClick={() => setIsEditing(false)}>Cancel</Button>
                        </div>
                    </form>
                )}

                {/* the title is written by users, so only the id goes into the question */}
                {canAskAi && (
                    <div className="mt-5 flex flex-wrap gap-2">
                        <AskClaudeButton
                            label="Summarize in Claude"
                            question={`Open the BookHub note with id ${note._id} using read_note and summarize it simply. Mention page numbers.`}
                        />
                        <AskClaudeButton
                            label="Quiz me in Claude"
                            question={`Open the BookHub note with id ${note._id} using read_note and quiz me on it, one question at a time. Mention the page number after each answer.`}
                        />
                    </div>
                )}
            </div>

            {note.pdf?.url && (
                <iframe
                    src={`https://docs.google.com/viewer?url=${encodeURIComponent(note.pdf.url)}&embedded=true`}
                    title={note.title}
                    className="surface mb-5 h-[75svh] w-full"
                    allowFullScreen
                />
            )}

            <CommentSection noteId={note._id} currentUserId={currentUser?._id} />

            <SaveToPlaylistModal noteId={note._id} />
            <PeopleModal isOpen={showLikes} onClose={() => setShowLikes(false)} mode="likes" noteId={note._id} />
        </>
    );
}
