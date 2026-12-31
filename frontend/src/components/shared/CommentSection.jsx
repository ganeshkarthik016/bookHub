import { useState, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import { getNoteComments, addComment, deleteMyComment, editMyComment } from "../../services/comment.service"; 
import { useSelector } from "react-redux";
import useRequireLogin from "../../hooks/useRequireLogin";
import CommentItem from "./CommentItem";

export default function CommentSection({ noteId, currentUserId }) {
    const { user: currentUser } = useSelector((state) => state.auth);
    const requireLogin = useRequireLogin();
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isPosting, setIsPosting] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    // Fetch initial comments
    useEffect(() => {
        const fetchComments = async () => {
            setIsLoading(true);
            try {
                const data = await getNoteComments(noteId, 1);
                if (data) {
                    setComments(data.comments);
                    setHasMore(data.hasMore);
                }
            } catch {
                console.error("Failed to load comments");
            } finally {
                setIsLoading(false);
            }
        };
        fetchComments();
    }, [noteId]);

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setIsPosting(true);
        try {
            const response = await addComment(noteId, newComment);
            if (response) {
                // Optimistically add the new comment to the top of the list
                setComments([{...response, user: currentUser}, ...comments]);
                setNewComment("");
            }
        } catch {
            console.error("Failed to post comment");
        } finally {
            setIsPosting(false);
        }
    };

    const handleDelete = async (commentId) => {
        try {
            await deleteMyComment(commentId);
            setComments(comments.filter(c => c._id !== commentId));
        } catch {
            console.error("Failed to delete");
        }
    };

    const handleEdit = async (commentId, newText) => {
        try {
            // FIX: Passed newText as a string instead of { text: newText }
            const updated = await editMyComment(commentId, newText);
            setComments(comments.map(c => c._id === commentId ? updated : c));
        } catch {
            console.error("Failed to edit");
        }
    };

    const loadMore = async () => {
        const nextPage = page + 1;
        try {
            const data = await getNoteComments(noteId, nextPage);
            if (data) {
                setComments([...comments, ...data.comments]);
                setPage(nextPage);
                setHasMore(data.hasMore);
            }
        } catch {
            console.error("Failed to load more comments");
        }
    };

    return (
        <div className="surface p-5 sm:p-6">
            <h2 className="mb-3 text-lg font-bold text-gray-900">Comments</h2>

            {/* Comment Input Box */}
            {currentUser ? (
                <form onSubmit={handlePostComment} className="mb-4 flex items-start gap-3">
                    <div className="flex-1">
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            aria-label="Your comment"
                            placeholder="Ask a question or say what helped"
                            className="field resize-none"
                            rows="2"
                        />
                        <div className="mt-2 flex justify-end">
                            <button
                                type="submit"
                                disabled={isPosting || !newComment.trim()}
                                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isPosting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                Post
                            </button>
                        </div>
                    </div>
                </form>
            ) : (
                <button type="button" onClick={() => requireLogin("comment")} className="link mb-4">Log in to comment</button>
            )}

            {/* Comments List */}
            <div className="flex flex-col">
                {isLoading ? (
                    <div className="py-8 text-center text-gray-600">Loading comments...</div>
                ) : comments.length > 0 ? (
                    <>
                        {comments.map((comment) => (
                            <CommentItem 
                                key={comment._id} 
                                comment={comment} 
                                currentUserId={currentUserId}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))}
                        
                        {/* Pagination Button */}
                        {hasMore && (
                            <button 
                                onClick={loadMore}
                                className="mt-3 w-full rounded-lg bg-gray-100 py-2 font-semibold text-gray-800 hover:bg-gray-200"
                            >
                                Load more comments
                            </button>
                        )}
                    </>
                ) : (
                    <div className="py-6 text-gray-600">
                        No comments yet.
                    </div>
                )}
            </div>
        </div>
    );
}