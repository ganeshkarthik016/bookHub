import { Lock, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/format.js";

export default function PlaylistCard({ playlist }) {
    const Icon = playlist.isPrivate ? Lock : Globe;

    return (
        <Link to={`/playlists/${playlist._id}`} className="surface group flex min-w-0 flex-col gap-2 p-5">
            <h3 className="line-clamp-2 text-lg leading-snug font-bold text-gray-900 group-hover:text-blue-700">{playlist.name}</h3>
            {playlist.shortNotes && <p className="line-clamp-2 text-sm text-gray-600">{playlist.shortNotes}</p>}
            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-sm text-gray-600">
                <span className="flex items-center gap-1.5"><Icon className="h-4 w-4" /> {playlist.isPrivate ? "Private" : "Public"}</span>
                <span>{formatDate(playlist.createdAt)}</span>
                {playlist.owner?.userName && <span className="truncate">@{playlist.owner.userName}</span>}
            </div>
        </Link>
    );
}
