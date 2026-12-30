import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, ListMusic, PenLine, Eye } from "lucide-react";
import { 
    getMyPlaylists, 
    getMyEditorPlaylists, 
    getMyViewerPlaylists 
} from "../services/playlist.service";
import { openModal } from "../store/slices/uiSlice";
import { Button, EmptyState, Loading, PageHeader, PlaylistCard, Tabs } from "../components";

export default function MyPlaylists() {
    const dispatch = useDispatch();
    const { listVersion } = useSelector((state) => state.ui);
    
    // States for the three different playlist categories
    const [ownedPlaylists, setOwnedPlaylists] = useState([]);
    const [editorPlaylists, setEditorPlaylists] = useState([]);
    const [viewerPlaylists, setViewerPlaylists] = useState([]);
    
    const [activeTab, setActiveTab] = useState("owned"); 
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAllPlaylists = async () => {
            setError("");
            try {
                // Fetch everything concurrently for maximum speed
                const [ownedData, editorData, viewerData] = await Promise.all([
                    getMyPlaylists(),
                    getMyEditorPlaylists(),
                    getMyViewerPlaylists()
                ]);

                if (ownedData) setOwnedPlaylists(ownedData);
                if (editorData) setEditorPlaylists(editorData);
                if (viewerData) setViewerPlaylists(viewerData);
            } catch {
                setError("Failed to load your playlists.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllPlaylists();
    }, [listVersion]);

    const tabs = [
        { id: "owned", name: "Mine", icon: ListMusic, count: ownedPlaylists.length },
        { id: "editor", name: "I can edit", icon: PenLine, count: editorPlaylists.length },
        { id: "viewer", name: "I can view", icon: Eye, count: viewerPlaylists.length },
    ];

    // Helper function to keep our JSX clean when rendering the active grid
    const renderGrid = (playlists, emptyTitle, emptyDesc) => {
        if (playlists.length === 0) {
            return (
                <EmptyState 
                    icon={ListMusic}
                    title={emptyTitle} 
                    description={emptyDesc}
                    // Only show the "Create" button on the owned tab
                    actionText={activeTab === "owned" ? "Create playlist" : null}
                    onAction={activeTab === "owned" ? () => dispatch(openModal("CREATE_PLAYLIST")) : null}
                />
            );
        }

        return (
            <div className="card-grid">
                {playlists.map((item) => {
                    // If the backend returns a Share document, the playlist is nested inside item.playlist
                    // If it returns the playlist directly, we just use item.
                    const actualPlaylist = item.playlist || item;
                    return (
                        <PlaylistCard key={actualPlaylist._id} playlist={actualPlaylist} />
                    );
                })}
            </div>
        );
    };

    return (
        <>
            <PageHeader title="Playlists">
                <Button onClick={() => dispatch(openModal("CREATE_PLAYLIST"))}>
                    <Plus className="h-4 w-4" /> Create playlist
                </Button>
            </PageHeader>

            <div className="mb-6">
                <Tabs label="Playlists" tabs={tabs} active={activeTab} onChange={setActiveTab} />
            </div>

            {error ? (
                <p className="notice notice-error">{error}</p>
            ) : isLoading ? (
                <Loading />
            ) : (
                <div className="mt-6">
                    {activeTab === "owned" && renderGrid(
                        ownedPlaylists, 
                        "No playlists yet", 
                        "Group notes for a subject or an exam."
                    )}
                    
                    {activeTab === "editor" && renderGrid(
                        editorPlaylists, 
                        "Nothing to edit", 
                        "Playlists others let you edit will appear here."
                    )}
                    
                    {activeTab === "viewer" && renderGrid(
                        viewerPlaylists, 
                        "Nothing shared with you", 
                        "Playlists others let you view will appear here."
                    )}
                </div>
            )}
        </>
    );
}