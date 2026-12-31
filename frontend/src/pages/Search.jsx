import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Users, FileText, Search as SearchIcon } from "lucide-react";
import { searchNotes } from "../services/note.service";
import { searchUsersCall } from "../services/auth.service";
import { AskClaudeButton, Button, EmptyState, Input, Loading, NoteCard, PageHeader, Tabs, UserCard } from "../components";

export default function Search() {
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get("q") || "";
    const { isAuthenticated } = useSelector((state) => state.auth);

    const [activeTab, setActiveTab] = useState("notes");
    const [searchInput, setSearchInput] = useState(query);
    const [lastQuery, setLastQuery] = useState(query);

    if (query !== lastQuery) {
        setLastQuery(query);
        setSearchInput(query);
    }

    const [notes, setNotes] = useState([]);
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!query.trim()) return;

        const fetchResults = async () => {
            setIsLoading(true);
            setError("");
            try {
                // Fire both searches concurrently for speed
                const [notesData, usersData] = await Promise.all([
                    searchNotes({ search: query, limit: 20 }),
                    isAuthenticated ? searchUsersCall(query) : []
                ]);

                if (notesData?.notes) setNotes(notesData.notes);
                if (usersData) setUsers(usersData);
            } catch {
                setError("Failed to fetch search results.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchResults();
    }, [query, isAuthenticated]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            setSearchParams({ q: searchInput.trim() });
        }
    };

    const tabs = [
        { id: "notes", name: "Notes", icon: FileText, count: notes.length },
        isAuthenticated && { id: "users", name: "People", icon: Users, count: users.length },
    ].filter(Boolean);

    return (
        <>
            <PageHeader title="Search" />
            <form role="search" onSubmit={handleSearchSubmit} className="flex items-end gap-3">
                <Input
                    type="search"
                    aria-label={isAuthenticated ? "Search notes and people" : "Search notes"}
                    placeholder={isAuthenticated ? "Notes, tags or people" : "Notes or tags"}
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />
                <Button type="submit" disabled={!searchInput.trim()}>
                    <SearchIcon className="h-4 w-4" /> Search
                </Button>
            </form>

            {query.trim() && (
                <div className="my-6 flex flex-wrap items-start justify-between gap-4">
                    <Tabs label="Results" tabs={tabs} active={activeTab} onChange={setActiveTab} />
                    <AskClaudeButton
                        key={query}
                        question={`Search BookHub notes for "${query.trim()}", read the best matches and explain the topic simply. Mention the note and page numbers.`}
                    />
                </div>
            )}

            {/* Results Area */}
            {isLoading ? (
                <Loading className="min-h-[30svh]" />
            ) : error ? (
                <p className="notice notice-error">{error}</p>
            ) : !query ? (
                <EmptyState icon={SearchIcon} title="What are you studying?" description={isAuthenticated ? "Search a topic, a tag or a classmate's name." : "Search a topic or a tag."} />
            ) : (
                <div className="mt-6">
                    {/* Notes Tab */}
                    {activeTab === "notes" && (
                        notes.length > 0 ? (
                            <div className="card-grid">
                                {notes.map((note) => <NoteCard key={note._id} note={note} query={query} />)}
                            </div>
                        ) : (
                            <EmptyState title="No notes found" description={`No title, tag or description matches "${query}". Ask in Claude also searches inside the PDFs.`} />
                        )
                    )}

                    {/* Users Tab */}
                    {activeTab === "users" && (
                        users.length > 0 ? (
                            <div className="flex flex-col gap-3">
                                {users.map((user) => <UserCard key={user._id} user={user} />)}
                            </div>
                        ) : (
                            <EmptyState icon={Users} title="No one found" description={`No one is named "${query}".`} />
                        )
                    )}
                </div>
            )}
        </>
    );
}