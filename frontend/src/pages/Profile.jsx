import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FileText, ListMusic } from "lucide-react";
import { getUserProfile } from "../services/user.service";
import { getUserNotes } from "../services/note.service";
import { getUserPlaylists } from "../services/playlist.service";
import { openModal } from "../store/slices/uiSlice";
import { Avatar, Button, EmptyState, FollowButton, Loading, NoteCard, PeopleModal, PlaylistCard, Tabs } from "../components";
import { formatDate, startsWithQuote } from "../utils/format";

export default function Profile() {
    const { userName } = useParams();
    const dispatch = useDispatch();
    const { user: currentUser } = useSelector((state) => state.auth);

    const [profile, setProfile] = useState(null);
    const [notes, setNotes] = useState([]);
    const [playlists, setPlaylists] = useState([]);
    
    const [activeTab, setActiveTab] = useState("notes"); // 'notes' or 'playlists'
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [peopleModal, setPeopleModal] = useState(null);

    // Check if the current logged-in user is viewing their own profile
    const isOwnProfile = currentUser?.userName === userName;

    useEffect(() => {
        const fetchProfileData = async () => {
            setIsLoading(true);
            setError("");
            try {
                // 1. Fetch the user's basic profile stats
                const profileData = await getUserProfile(userName);
                if (profileData) setProfile(profileData);

                // 2. Fetch their public notes and playlists concurrently
                const [notesData, playlistsData] = await Promise.all([
                    getUserNotes(userName),
                    getUserPlaylists(userName)
                ]);

                if (notesData?.notes) setNotes(notesData.notes);
                if (playlistsData) setPlaylists(playlistsData);

            } catch (err) {
                setError(err.message || "User not found.");
            } finally {
                setIsLoading(false);
            }
        };

        if (userName) fetchProfileData();
    }, [userName]);

    if (isLoading) {
        return (
            <Loading />
        );
    }

    if (error || !profile) {
        return (
            <div>
                <EmptyState 
                    title="Profile not found" 
                    description={error || "The user you are looking for doesn't exist."} 
                />
            </div>
        );
    }

    const tabs = [
        { id: "notes", name: "Notes", icon: FileText, count: notes.length },
        { id: "playlists", name: "Playlists", icon: ListMusic, count: playlists.length },
    ];

    return (
        <>
            <div className="surface overflow-hidden">
                <div className="banner h-24 sm:h-32" />
                <div className="px-5 pb-6 sm:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <Avatar user={profile} size="lg" className="-mt-12 ring-4 ring-white" />
                        <div className="pt-3">
                            {isOwnProfile ? (
                                <Button bgColor="bg-gray-100 hover:bg-gray-200" textColor="text-gray-800" onClick={() => dispatch(openModal("EDIT_PROFILE"))}>
                                    Edit profile
                                </Button>
                            ) : (
                                <FollowButton userId={profile._id} initialIsFollowing={profile.isFollowing} />
                            )}
                        </div>
                    </div>

                    <h1 className="mt-4 text-2xl font-bold text-gray-900">{profile.userFullName || profile.userName}</h1>
                    <p className="wrap-anywhere text-gray-600">@{profile.userName}</p>
                    {profile.bio && (
                        <p className={`mt-3 max-w-prose whitespace-pre-wrap wrap-anywhere text-gray-800 ${startsWithQuote(profile.bio) ? "hang-quote" : ""}`}>{profile.bio}</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-gray-600">
                        <button type="button" onClick={() => setPeopleModal("followers")} className="rounded hover:text-blue-700">
                            <span className="font-bold text-gray-900">{profile.followersCount}</span> {profile.followersCount === 1 ? "follower" : "followers"}
                        </button>
                        <button type="button" onClick={() => setPeopleModal("following")} className="rounded hover:text-blue-700">
                            <span className="font-bold text-gray-900">{profile.followingCount}</span> following
                        </button>
                        <span>Joined {formatDate(profile.createdAt)}</span>
                    </div>
                </div>
            </div>

            <div className="mt-6">
                <Tabs label="Profile" tabs={tabs} active={activeTab} onChange={setActiveTab} />
            </div>

            {/* --- TAB CONTENT --- */}
            <div className="mt-6">
                {activeTab === "notes" && (
                    notes.length > 0 ? (
                        <div className="card-grid">
                            {notes.map((note) => (
                                <NoteCard key={note._id} note={note} />
                            ))}
                        </div>
                    ) : (
                        <EmptyState 
                            title="No notes" 
                            description={isOwnProfile ? "You haven't uploaded any public notes yet." : "This user has no public notes."} 
                            actionText={isOwnProfile ? "Upload PDF" : null}
                            onAction={() => dispatch(openModal("UPLOAD_NOTE"))}
                        />
                    )
                )}

                {activeTab === "playlists" && (
                    playlists.length > 0 ? (
                        <div className="card-grid">
                            {playlists.map((playlist) => (
                                <PlaylistCard key={playlist._id} playlist={playlist} />
                            ))}
                        </div>
                    ) : (
                        <EmptyState 
                            title="No playlists" 
                            description={isOwnProfile ? "You haven't created any public playlists." : "This user has no public playlists."} 
                            actionText={isOwnProfile ? "Create playlist" : null}
                            onAction={() => dispatch(openModal("CREATE_PLAYLIST"))}
                        />
                    )
                )}
            </div>
            <PeopleModal isOpen={!!peopleModal} onClose={() => setPeopleModal(null)} mode={peopleModal} userId={profile._id} />
        </>
    );
}
