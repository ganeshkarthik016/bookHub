import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Loader2, Mail } from "lucide-react";
import { sendEmailVerificationOtp, verifyEmailOtp } from "../services/user.service";
import { loginSuccess } from "../store/slices/authSlice";
import { Button, OtpInput } from "../components";
import useCountdown from "../hooks/useCountdown";

export default function EmailVerification() {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const nextPage = useLocation().state?.from || "/";
    const { verification } = useSelector((state) => state.ui);

    const [codeSent, setCodeSent] = useState(Boolean(verification.codeSent));
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(verification.error || "");
    const [secondsLeft, setSecondsLeft] = useCountdown();

    useEffect(() => {
        if (user?.isVerified) navigate(nextPage, { replace: true });
    }, [user, navigate, nextPage]);

    const sendCode = async () => {
        setSending(true);
        setError("");
        setMessage("");
        try {
            await sendEmailVerificationOtp();
            setOtp("");
            setCodeSent(true);
            setSecondsLeft(60);
            setMessage("Code sent. If you can't see it, check your spam folder.");
        } catch (err) {
            if (err.statusCode === 429) setCodeSent(true);
            setError(err.message || "Could not send a verification code.");
        } finally {
            setSending(false);
        }
    };

    const verify = async (event) => {
        event.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);
        try {
            await verifyEmailOtp({ otp });
            dispatch(loginSuccess({ ...user, isVerified: true }));
        } catch (err) {
            setError(err.message || "That code is not right. Check it and try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-md py-6 sm:py-12">
            <div className="surface p-6 sm:p-8">
                <h1 className="text-2xl font-bold text-gray-900">Verify your email</h1>
                <p className="mt-2 text-sm break-words text-gray-600">
                    {codeSent ? "Enter the code we sent to " : "We'll send a 6-digit code to "}
                    <span className="font-semibold text-gray-900">{user?.email}</span>.
                </p>

                <div className="mt-6 space-y-4" aria-live="polite">
                    {error && <p className="notice notice-error">{error}</p>}
                    {message && <p className="notice notice-success">{message}</p>}
                </div>

                {codeSent ? (
                    <>
                        <form onSubmit={verify} className="mt-4 space-y-4">
                            <OtpInput value={otp} onChange={setOtp} />
                            <Button type="submit" disabled={loading || otp.length !== 6} className="w-full">
                                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                                {loading ? "Verifying..." : "Verify email"}
                            </Button>
                        </form>
                        <button type="button" onClick={sendCode} disabled={sending || secondsLeft > 0} className="link mt-4 text-sm">
                            {sending ? "Sending..." : secondsLeft > 0 ? `Send again in ${secondsLeft}s` : "Send a new code"}
                        </button>
                    </>
                ) : (
                    <Button onClick={sendCode} disabled={sending} className="mt-4 w-full">
                        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                        {sending ? "Sending..." : "Send code"}
                    </Button>
                )}

                <p className="mt-6 text-sm text-gray-600">
                    Wrong address? <Link to="/settings" className="link">Change it in settings</Link>, or{" "}
                    <Link to={nextPage} className="link">skip for now</Link>.
                </p>
            </div>
        </div>
    );
}
