import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FileText, PenLine, Plus } from "lucide-react";
import { getMyNotes } from "../services/note.service";
import { openModal } from "../store/slices/uiSlice";
import { Button, EmptyState, Loading, NoteCard, PageHeader } from "../components";

export default function MyNotes() {
    const dispatch = useDispatch();
    const { listVersion } = useSelector((state) => state.ui);
    const [notes, setNotes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchNotes = async () => {
            try {
                const data = await getMyNotes({ page: 1, limit: 50 });
                if (data?.notes) {
                    setNotes(data.notes);
                }
            } catch {
                setError("Failed to load your notes.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchNotes();
    }, [listVersion]);

    return (
        <>
            <PageHeader title="My notes">
                <Button onClick={() => dispatch(openModal("WRITE_NOTE"))} bgColor="bg-white hover:bg-gray-200" textColor="text-gray-800">
                    <PenLine className="h-4 w-4" /> Write note
                </Button>
                <Button onClick={() => dispatch(openModal("UPLOAD_NOTE"))}>
                    <Plus className="h-4 w-4" /> Upload PDF
                </Button>
            </PageHeader>

            {error ? (
                <p className="notice notice-error">{error}</p>
            ) : isLoading ? (
                <Loading />
            ) : notes.length === 0 ? (
                <EmptyState 
                    icon={FileText}
                    title="No notes uploaded"
                    description="Upload a PDF to keep it here and share it with others."
                    actionText="Upload PDF"
                    onAction={() => dispatch(openModal("UPLOAD_NOTE"))}
                />
            ) : (
                <div className="card-grid">
                    {notes.map((note) => (
                        <NoteCard key={note._id} note={note} />
                    ))}
                </div>
            )}
        </>
    );
}