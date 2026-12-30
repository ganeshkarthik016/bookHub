import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Flame, Clock, Eye } from "lucide-react";
import { searchNotes } from "../services/note.service"; 
import { Button, EmptyState, Loading, NoteCard, PageHeader, Tabs } from "../components";

const sorts = [
    { id: "newest", name: "Newest", icon: Clock },
    { id: "popular", name: "Popular", icon: Flame },
    { id: "views", name: "Most viewed", icon: Eye },
];

export default function Home() {
    const [searchParams, setSearchParams] = useSearchParams();
    const currentSort = searchParams.get("sort") || "newest";

    const [notes, setNotes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchInitialFeed = async () => {
            setIsLoading(true);
            setError("");
            try {
                // Empty query gives us the global public feed
                const data = await searchNotes({ sort: currentSort, page: 1, limit: 12 });
                if (data) {
                    setNotes(data.notes);
                    setHasMore(data.hasMore);
                    setPage(1);
                }
            } catch {
                setError("Failed to load the feed. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialFeed();
    }, [currentSort]);

    const loadMore = async () => {
        const nextPage = page + 1;
        try {
            const data = await searchNotes({ sort: currentSort, page: nextPage, limit: 12 });
            if (data) {
                setNotes((prev) => [...prev, ...data.notes]);
                setHasMore(data.hasMore);
                setPage(nextPage);
            }
        } catch {
            console.error("Failed to load more notes");
        }
    };

    const handleSortChange = (sortType) => {
        setSearchParams({ sort: sortType });
    };

    return (
        <>
            <PageHeader title="Explore notes">
                <Tabs label="Sort notes" tabs={sorts} active={currentSort} onChange={handleSortChange} />
            </PageHeader>

            {error ? (
                <p className="notice notice-error">{error}</p>
            ) : isLoading ? (
                <Loading />
            ) : notes.length === 0 ? (
                <EmptyState 
                    title="No notes yet"
                    description="Upload the first one from My notes."
                />
            ) : (
                <div className="flex flex-col items-center">
                    <div className="card-grid w-full">
                        {notes.map((note) => (
                            <NoteCard key={note._id} note={note} />
                        ))}
                    </div>

                    {hasMore && (
                        <Button onClick={loadMore} bgColor="bg-white hover:bg-gray-200" textColor="text-gray-800" className="mt-8 shadow-sm">
                            Load more notes
                        </Button>
                    )}
                </div>
            )}
        </>
    );
}