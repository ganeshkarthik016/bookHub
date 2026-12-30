import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Camera, Loader2, Save } from "lucide-react";
import { closeModal } from "../../store/slices/uiSlice";
import { updateAccountDetails, updateProfilePic } from "../../services/user.service"; 
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";

export default function EditProfileModal({ currentUser }) {
    // ... (state and useEffect remain the same)
    const dispatch = useDispatch();
    const { activeModal } = useSelector((state) => state.ui);
    const isOpen = activeModal === "EDIT_PROFILE";

    const [userFullName, setUserFullName] = useState("");
    const [bio, setBio] = useState("");
    const [isUpdatingInfo, setIsUpdatingInfo] = useState(false);
    const [profilePic, setProfilePic] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [isUpdatingPic, setIsUpdatingPic] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        if (currentUser && isOpen) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setUserFullName(currentUser.userFullName || "");
            setBio(currentUser.bio || "");
            setPreviewUrl(currentUser.profilePic?.url || "");
        }
    }, [currentUser, isOpen]);

    const handleInfoSubmit = async (e) => {
        e.preventDefault();
        setError(""); setSuccess(""); setIsUpdatingInfo(true);
        try {
            await updateAccountDetails({ userFullName, bio }); 
            setSuccess("Profile details updated successfully!");
        } catch (err) {
            setError(err.message || "Failed to update profile info");
        } finally {
            setIsUpdatingInfo(false);
        }
    };

    const handlePicSubmit = async (e) => {
        e.preventDefault();
        if (!profilePic) return;
        setError(""); setSuccess(""); setIsUpdatingPic(true);
        try {
            const formData = new FormData();
            formData.append("profilePic", profilePic);
            await updateProfilePic(formData); 
            setSuccess("Profile picture updated successfully!");
            setProfilePic(null);
        } catch (err) {
            setError(err.message || "Failed to update profile picture");
        } finally {
            setIsUpdatingPic(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfilePic(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };


    return (
        <Modal isOpen={isOpen} onClose={() => { setError(""); setSuccess(""); dispatch(closeModal()); }} title="Edit profile" maxWidth="max-w-lg">
            <div className="flex flex-col gap-8">
                {error && <div className="notice notice-error">{error}</div>}
                {success && <div className="notice notice-success">{success}</div>}
                <form onSubmit={handlePicSubmit} className="flex flex-col items-center gap-4 rounded-xl bg-gray-100 p-5">
                    <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-white shadow-md">
                        <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                        <label className="absolute bottom-0 left-0 right-0 flex cursor-pointer items-center justify-center bg-black/50 py-1 text-white hover:bg-black/70 transition-colors">
                            <Camera className="h-4 w-4" />
                            <input type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
                        </label>
                    </div>
                    {profilePic && (
                        <Button type="submit" disabled={isUpdatingPic} className="flex items-center gap-2 text-sm">
                            {isUpdatingPic ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save picture
                        </Button>
                    )}
                </form>
                <form onSubmit={handleInfoSubmit} className="flex flex-col gap-4">
                    <Input label="Full name" value={userFullName} onChange={(e) => setUserFullName(e.target.value)} />
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-semibold text-gray-700">Bio</label>
                        <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows="3" className="field resize-none" />
                    </div>
                    <div className="mt-2 flex justify-end gap-3">
                        <Button type="button" bgColor="bg-gray-100 hover:bg-gray-200" textColor="text-gray-800" onClick={() => dispatch(closeModal())}>Cancel</Button>
                        <Button type="submit" disabled={isUpdatingInfo || (!userFullName.trim() && !bio.trim())}>{isUpdatingInfo ? "Saving..." : "Save details"}</Button>
                    </div>
                </form>
            </div>
        </Modal>
    );
}