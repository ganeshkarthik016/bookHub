import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { changeGmail } from "../services/user.service";
import { loginSuccess } from "../store/slices/authSlice";
import { openModal } from "../store/slices/uiSlice";
import { Button, Input, PageHeader } from "../components";

const quiet = { bgColor: "bg-gray-100 hover:bg-gray-200", textColor: "text-gray-800" };

function Setting({ title, description, children }) {
    return (
        <section className="flex flex-col items-start justify-between gap-3 px-5 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
            <div className="min-w-0">
                <h2 className="font-bold text-gray-900">{title}</h2>
                <p className="mt-0.5 text-gray-600">{description}</p>
            </div>
            {children}
        </section>
    );
}

export default function AccountSettings() {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [email, setEmail] = useState(user?.email || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const submit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");
        try {
            await changeGmail({ email });
            dispatch(loginSuccess({ ...user, email: email.trim().toLowerCase(), isVerified: false }));
        } catch (err) {
            setError(err.message || "Could not change your email.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <PageHeader title="Settings" />
            <div className="surface py-1">
                <Setting title="Profile" description="Your name, bio and picture.">
                    <Button {...quiet} onClick={() => dispatch(openModal("EDIT_PROFILE"))}>Edit profile</Button>
                </Setting>
                <Setting title="Password" description="Changing it also disconnects your AI apps.">
                    <Button {...quiet} onClick={() => dispatch(openModal("CHANGE_PASSWORD"))}>Change password</Button>
                </Setting>
                <Setting title="Connect your AI" description="Let Claude or another AI app search and read your notes.">
                    <Button {...quiet} onClick={() => dispatch(openModal("AI_TOKEN"))}>Manage AI token</Button>
                </Setting>
                <Setting
                    title={user?.isVerified ? "Email verified" : "Email not verified"}
                    description={user?.isVerified ? "You can use it to reset your password." : "Verify it now, or you won't be able to reset a forgotten password."}
                >
                    {!user?.isVerified && <Button onClick={() => navigate("/verify-email")}>Verify email</Button>}
                </Setting>
                <form onSubmit={submit} className="px-5 pb-5 sm:px-6">
                    {error && <p className="notice notice-error mb-3">{error}</p>}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <Input label="Email address" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                        <Button type="submit" {...quiet} disabled={loading || !email.trim() || email === user?.email}>
                            {loading ? "Changing..." : "Change email"}
                        </Button>
                    </div>
                </form>
            </div>

            <div className="mt-6 rounded-[0.875rem] bg-red-50 py-1">
                <Setting title="Delete account" description="This deletes your notes, playlists and comments forever. You can't undo it.">
                    <Button bgColor="bg-red-700 hover:bg-red-800" onClick={() => dispatch(openModal("DELETE_ACCOUNT"))}>Delete account</Button>
                </Setting>
            </div>
        </>
    );
}
