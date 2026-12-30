import { useState } from "react";
import { Link } from "react-router-dom";
import { MoreHorizontal, Edit2, Trash2 } from "lucide-react";
import Avatar from "../ui/Avatar";
import { formatDate, startsWithQuote } from "../../utils/format";

export default function CommentItem({ comment, currentUserId, onEdit, onDelete }) {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(comment.text);
    const [showOptions, setShowOptions] = useState(false);

    const isOwner = currentUserId === comment.user?._id;

    const handleSave = () => {
        if (editText.trim() && editText !== comment.text) {
            onEdit(comment._id, editText);
        }
        setIsEditing(false);
    };

    return (
        <div className="flex gap-3 py-3">
            {/* User Avatar */}
            <Link to={`/profile/${comment.user?.userName}`} className="flex-shrink-0">
                <Avatar user={comment.user} />
            </Link>

            <div className="min-w-0 flex-1">
                {/* Header: Name, Date, and Options */}
                <div className="flex items-center justify-between">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                        <Link 
                            to={`/profile/${comment.user?.userName}`}
                            className="font-bold wrap-anywhere text-gray-900 hover:underline"
                        >
                            {comment.user?.userName}
                        </Link>
                        <span className="text-sm text-gray-600">
                            {formatDate(comment.createdAt)}
                        </span>
                        {comment.is_edited && (
                            <span className="text-sm text-gray-600">edited</span>
                        )}
                    </div>

                    {/* Options Menu (Only if owner) */}
                    {isOwner && (
                        <div className="relative">
                            <button 
                                type="button"
                                aria-label="Comment options"
                                aria-expanded={showOptions}
                                onClick={() => setShowOptions(!showOptions)}
                                className="icon-button -my-2"
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </button>
                            
                            {showOptions && (
                                <div className="absolute right-0 top-6 z-10 w-36 rounded-lg bg-white p-1 shadow-lg">
                                    <button 
                                        onClick={() => { setIsEditing(true); setShowOptions(false); }}
                                        className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                        <Edit2 className="mr-2 h-3 w-3" /> Edit
                                    </button>
                                    <button 
                                        onClick={() => { onDelete(comment._id); setShowOptions(false); }}
                                        className="flex w-full items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                                    >
                                        <Trash2 className="mr-2 h-3 w-3" /> Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Comment Body */}
                {isEditing ? (
                    <div className="mt-2">
                        <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="field resize-none"
                            rows="2"
                        />
                        <div className="mt-2 flex gap-2">
                            <button 
                                onClick={handleSave}
                                className="rounded bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Save
                            </button>
                            <button 
                                onClick={() => { setIsEditing(false); setEditText(comment.text); }}
                                className="rounded bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-200"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <p className={`mt-0.5 whitespace-pre-wrap wrap-anywhere text-gray-800 ${startsWithQuote(comment.text) ? "hang-quote" : ""}`}>
                        {comment.text}
                    </p>
                )}
            </div>
        </div>
    );
}