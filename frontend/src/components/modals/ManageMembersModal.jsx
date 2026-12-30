import { useState, useEffect } from "react";
import { UserMinus, Loader2, Shield } from "lucide-react";
import Avatar from "../ui/Avatar";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { getPlaylistMembers, updateMemberRole, removeMember } from "../../services/playlist.service"; 

export default function ManageMembersModal({ isOpen, onClose, playlistId }) {
    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isOpen || !playlistId) return;

        const fetchMembers = async () => {
            setIsLoading(true);
            try {
                const data = await getPlaylistMembers(playlistId); 
                setMembers(data);
            } catch {
                setError("Failed to load members.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchMembers();
    }, [isOpen, playlistId]);

    const handleRoleChange = async (userId, newRole) => {
        setActionLoading(userId);
        try {
            await updateMemberRole(playlistId, userId, newRole); 
            setMembers((prev) => prev.map((m) => m.user._id === userId ? { ...m, role: newRole } : m));
        } catch (err) {
            setError(err.message || "Failed to update role");
        } finally {
            setActionLoading(null);
        }
    };

    const handleRemove = async (userId) => {
        setActionLoading(userId);
        try {
            await removeMember(playlistId, userId); 
            setMembers((prev) => prev.filter((m) => m.user._id !== userId));
        } catch (err) {
            setError(err.message || "Failed to remove member");
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Manage Collaborators" maxWidth="max-w-lg">
            <div className="flex flex-col gap-4">
                {error && <div className="notice notice-error">{error}</div>}
                <div className="max-h-80 overflow-y-auto pr-2">
                    {isLoading ? (
                        <div className="py-8 text-center text-gray-600">Loading members...</div>
                    ) : members.length === 0 ? (
                        <div className="py-8 text-center text-gray-600">No members found.</div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {members.map((member) => (
                                <div key={member.user._id} className="flex items-center justify-between gap-3 rounded-lg bg-gray-100 p-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <Avatar user={member.user} />
                                        <div className="flex min-w-0 flex-col">
                                            <span className="truncate text-sm font-bold text-gray-900">{member.user.userName}</span>
                                            <span className="text-sm text-gray-600 capitalize">{member.role.toLowerCase()}</span>
                                        </div>
                                    </div>
                                    {member.role !== "OWNER" && (
                                        <div className="flex items-center gap-2">
                                            <select value={member.role} onChange={(e) => handleRoleChange(member.user._id, e.target.value)} disabled={actionLoading === member.user._id} className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm focus:border-blue-500">
                                                <option value="VIEWER">Viewer</option>
                                                <option value="EDITOR">Editor</option>
                                            </select>
                                            <button onClick={() => handleRemove(member.user._id)} disabled={actionLoading === member.user._id} className="rounded p-1 text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50" aria-label={`Remove ${member.user.userName}`}>
                                                {actionLoading === member.user._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserMinus className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    )}
                                    {member.role === "OWNER" && <Shield className="h-5 w-5 text-blue-500 mr-2" />}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="mt-4 flex justify-end">
                    <Button onClick={onClose} bgColor="bg-gray-100 hover:bg-gray-200" textColor="text-gray-800">Done</Button>
                </div>
            </div>
        </Modal>
    );
}