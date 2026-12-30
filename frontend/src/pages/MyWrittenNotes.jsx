import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { PenLine, Trash2 } from "lucide-react";
import { getMyBlogs, updateBlog, deleteBlog } from "../services/blog.service";
import { openModal } from "../store/slices/uiSlice";
import { EmptyState, Button, Input, Loading, PageHeader } from "../components";

const pdfStatus = {
    PENDING: "Making the PDF",
    PROCESSING: "Making the PDF",
    READY: "PDF ready",
    FAILED: "PDF failed. Save the note to try again.",
};

const toDraft = (blog) => ({ title: blog.title, description: blog.description || "", content: blog.content });

export default function MyWrittenNotes() {
    const dispatch = useDispatch();
    const { listVersion } = useSelector((state) => state.ui);
    const [blogs, setBlogs] = useState([]);
    const [selected, setSelected] = useState(null);
    const [draft, setDraft] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const editorRef = useRef(null);

    useEffect(() => {
        getMyBlogs()
            .then(setBlogs)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [listVersion]);

    useEffect(() => {
        const isStacked = window.matchMedia("(max-width: 63.99rem)").matches;
        if (selected?._id && isStacked) editorRef.current?.scrollIntoView({ block: "start" });
    }, [selected?._id]);

    const isChanged = selected && JSON.stringify(draft) !== JSON.stringify(toDraft(selected));

    const select = (blog) => {
        if (isChanged && !window.confirm("You have changes you haven't saved. Leave them?")) return;
        setSelected(blog);
        setDraft(toDraft(blog));
    };

    const save = async (event) => {
        event.preventDefault();
        if (!draft.title.trim() || !draft.content.trim()) return setError("Title and content are required.");
        setSaving(true);
        setError("");
        try {
            const updated = await updateBlog(selected._id, draft);
            setSelected(updated);
            setDraft(toDraft(updated));
            setBlogs((all) => all.map((blog) => (blog._id === updated._id ? updated : blog)));
        } catch (err) {
            setError(err.message || "Could not save the note.");
        } finally {
            setSaving(false);
        }
    };

    const remove = async (blog) => {
        if (!window.confirm(`Delete "${blog.title}"? You can't undo this.`)) return;
        try {
            await deleteBlog(blog._id);
            setBlogs((all) => all.filter((item) => item._id !== blog._id));
            if (selected?._id === blog._id) {
                setSelected(null);
                setDraft(null);
            }
        } catch (err) {
            setError(err.message || "Could not delete the note.");
        }
    };

    if (loading) return <Loading />;

    return (
        <>
            <PageHeader title="Written notes" description="Only you can edit the text. Others see the PDF.">
                <Button onClick={() => dispatch(openModal("WRITE_NOTE"))}><PenLine className="h-4 w-4" /> Write note</Button>
            </PageHeader>
            {error && <p className="notice notice-error mb-4">{error}</p>}

            {blogs.length === 0 ? (
                <EmptyState icon={PenLine} title="No written notes" description="Type a note here and BookHub turns it into a PDF." actionText="Write a note" onAction={() => dispatch(openModal("WRITE_NOTE"))} />
            ) : (
                <div className={`grid items-start gap-5 ${selected ? "lg:grid-cols-[17rem_minmax(0,1fr)]" : ""}`}>
                    <ul className={selected ? "space-y-3" : "card-grid"}>
                        {blogs.map((blog) => (
                            <li key={blog._id} className={`min-w-0 rounded-[0.875rem] p-4 shadow-sm ${selected?._id === blog._id ? "bg-blue-100" : "bg-white"}`}>
                                <h2 className="font-bold wrap-anywhere text-gray-900">{blog.title}</h2>
                                {blog.description && <p className="mt-1 line-clamp-2 text-sm text-gray-600">{blog.description}</p>}
                                <p className="mt-1 text-sm text-gray-600">{pdfStatus[blog.pdfStatus]}</p>
                                <div className="mt-3 flex items-center gap-4 text-sm">
                                    <button type="button" onClick={() => select(blog)} className="link">Edit</button>
                                    {blog.pdfStatus === "READY" && <Link to={`/written-notes/${blog._id}`} className="link">View PDF</Link>}
                                    <button type="button" onClick={() => remove(blog)} aria-label={`Delete ${blog.title}`} className="icon-button -my-2 -mr-2 ml-auto">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    {selected && (
                        <form ref={editorRef} onSubmit={save} className="surface space-y-4 p-5">
                            <Input label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                            <Input label="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
                            <div>
                                <label htmlFor="written-content" className="mb-1 block text-sm font-semibold text-gray-700">Content</label>
                                <textarea id="written-content" value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} rows="16" className="field" />
                            </div>
                            <div className="flex justify-end">
                                <Button type="submit" disabled={saving || !isChanged}>{saving ? "Saving..." : "Save note"}</Button>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </>
    );
}
