import { Heart, Eye, Download, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../ui/Avatar.jsx";
import Highlight from "../ui/Highlight.jsx";
import { plural } from "../../utils/format.js";

const covers = ["bg-blue-700", "bg-blue-800", "bg-blue-900", "bg-blue-600"];

const pickCover = (id = "") => covers[parseInt(id.slice(-2), 16) % covers.length] || covers[0];

export default function NoteCard({ note, query }) {
    const hasCover = Boolean(note.coverImage?.url);
    const stats = [
        [Heart, note.likesCount, "like"],
        [Eye, note.views, "view"],
        [Download, note.downloads, "download"],
    ];

    return (
        <article className="surface flex min-w-0 flex-col overflow-hidden">
            <Link to={`/notes/${note._id}`} className="group relative block aspect-[16/9] -outline-offset-4">
                {hasCover ? (
                    <img src={note.coverImage.url} alt="" loading="lazy" className="h-full w-full bg-gray-200 object-cover" />
                ) : (
                    <span className={`flex h-full items-end p-4 ${pickCover(note._id)}`}>
                        <span className="line-clamp-3 text-xl leading-tight font-bold wrap-anywhere text-white group-hover:underline"><Highlight text={note.title} query={query} /></span>
                    </span>
                )}
                {note.isPrivate && (
                    <span className="absolute top-3 right-3 flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-semibold text-gray-800">
                        <Lock className="h-3 w-3" /> Private
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-4">
                {hasCover && (
                    <h3 className="line-clamp-2 leading-snug font-bold text-gray-900">
                        <Link to={`/notes/${note._id}`} className="rounded hover:text-blue-700">
                            <Highlight text={note.title} query={query} />
                        </Link>
                    </h3>
                )}
                {note.description && (
                    <p className="line-clamp-2 text-sm text-gray-600"><Highlight text={note.description} query={query} /></p>
                )}
                {note.tags?.length > 0 && (
                    <p className="line-clamp-1 text-sm text-gray-600">{note.tags.slice(0, 3).map((tag) => `#${tag}`).join(" ")}</p>
                )}

                <div className="mt-auto flex items-center justify-between gap-3">
                    {note.owner?.userName ? (
                        <Link to={`/profile/${note.owner.userName}`} className="flex min-w-0 items-center gap-2 rounded text-sm font-medium text-gray-700 hover:text-blue-700">
                            <Avatar user={note.owner} size="xs" />
                            <span className="truncate">{note.owner.userName}</span>
                        </Link>
                    ) : (
                        <span />
                    )}
                    <ul className="flex shrink-0 items-center gap-3 text-sm text-gray-600 tabular-nums">
                        {stats.map(([Icon, count, word]) => (
                            <li key={word} title={plural(count, word)} className="flex items-center gap-1">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                                <span aria-hidden="true">{count || 0}</span>
                                <span className="sr-only">{plural(count, word)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </article>
    );
}
