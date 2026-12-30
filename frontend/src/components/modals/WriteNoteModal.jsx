import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FileText, Loader2 } from "lucide-react";
import { closeModal, refreshLists } from "../../store/slices/uiSlice.js";
import { createBlog } from "../../services/blog.service.js";
import Modal from "../ui/Modal.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

export default function WriteNoteModal() {
    const dispatch = useDispatch();
    const isOpen = useSelector((state) => state.ui.activeModal === "WRITE_NOTE");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [content, setContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");

    const publish = async (event) => {
        event.preventDefault();
        if (!title.trim() || !content.trim()) return setError("Title and content are required.");
        setIsSaving(true); setError("");
        try {
            await createBlog({ title, description, content });
            setTitle(""); setDescription(""); setContent("");
            dispatch(refreshLists());
            dispatch(closeModal());
        } catch (err) { setError(err.message || "Could not save written note."); }
        finally { setIsSaving(false); }
    };

    return <Modal isOpen={isOpen} onClose={() => dispatch(closeModal())} title="Write a note" maxWidth="max-w-3xl">
        <form onSubmit={publish} className="flex flex-col gap-4">
            {error && <div className="notice notice-error">{error}</div>}
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
            <div><label htmlFor="write-content" className="mb-1 block text-sm font-semibold text-gray-700">Content</label><textarea id="write-content" value={content} onChange={(e) => setContent(e.target.value)} rows="12" className="field" /></div>
            <p className="text-sm text-gray-600">BookHub makes a PDF from this text for other students to read.</p>
            <div className="flex justify-end gap-3"><Button type="button" bgColor="bg-gray-100 hover:bg-gray-200" textColor="text-gray-800" onClick={() => dispatch(closeModal())} disabled={isSaving}>Cancel</Button><Button type="submit" disabled={isSaving} className="flex items-center gap-2">{isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}{isSaving ? "Saving..." : "Save note"}</Button></div>
        </form>
    </Modal>;
}
