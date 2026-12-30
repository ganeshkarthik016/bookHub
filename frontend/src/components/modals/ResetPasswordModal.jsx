import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2, KeyRound, Mail } from "lucide-react";
import { closeModal } from "../../store/slices/uiSlice";
import { forgetPasswordGenerateOtp, verifyResetPasswordOtp } from "../../services/user.service";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import OtpInput from "../ui/OtpInput";
import useCountdown from "../../hooks/useCountdown";
import Button from "../ui/Button";

export default function ResetPasswordModal() {
    const dispatch = useDispatch();
    const { activeModal } = useSelector((state) => state.ui);
    const isOpen = activeModal === "RESET_PASSWORD";

    const [step, setStep] = useState(1); // Step 1: Request OTP | Step 2: Verify & Reset
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [secondsLeft, setSecondsLeft] = useCountdown();

    // --- STEP 1: Send the OTP ---
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!email.trim()) return setError("Please enter your email address.");

        setIsLoading(true);
        try {
            await forgetPasswordGenerateOtp({ email });
            setSuccess("Code sent. If you can't see it, check your spam folder.");
            setOtp("");
            setSecondsLeft(60);
            setStep(2); // Move to password reset form
        } catch (err) {
            if (err.statusCode === 429) setStep(2);
            setError(err.message || "Failed to send the code. Check if the email is correct.");
        } finally {
            setIsLoading(false);
        }
    };

    // --- STEP 2: Verify OTP & Change Password ---
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!otp || otp.length !== 6) return setError("Please enter a valid 6-digit OTP.");
        if (newPassword !== confirmPassword) return setError("Passwords do not match.");
        if (newPassword.length < 8) return setError("Password must be at least 8 characters.");

        setIsLoading(true);
        try {
            await verifyResetPasswordOtp({ 
                email, 
                otp, 
                newPassword, 
                confirmPassword 
            });
            
            setSuccess("Password has been reset successfully! You can now log in.");
            
            // Auto close after 2 seconds
            setTimeout(() => {
                handleClose();
            }, 2000);
        } catch (err) {
            setError(err.message || "Invalid OTP or failed to reset password.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        setStep(1);
        setEmail("");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setError("");
        setSuccess("");
        dispatch(closeModal());
    };

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={handleClose} 
            title="Reset password"
            maxWidth="max-w-md"
        >
            <div className="flex flex-col gap-4">
                {error && <div className="notice notice-error">{error}</div>}
                {success && <div className="notice notice-success">{success}</div>}

                {/* --- UI for STEP 1: Email Input --- */}
                {step === 1 && (
                    <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
                        <p className="text-sm text-gray-600">
                            Enter your registered email address. We'll send you a 6-digit code to reset your password.
                        </p>
                        
                        <Input
                            label="Email address"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        <div className="mt-4 flex justify-end gap-3">
                            <Button type="button" bgColor="bg-gray-100 hover:bg-gray-200" textColor="text-gray-800" onClick={handleClose} disabled={isLoading}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isLoading || !email} className="flex items-center gap-2">
                                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                                Send code
                            </Button>
                        </div>
                    </form>
                )}

                {/* --- UI for STEP 2: OTP and New Password Input --- */}
                {step === 2 && (
                    <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
                        <p className="text-sm text-gray-600">
                            Code sent to <span className="font-semibold text-gray-900">{email}</span>.
                        </p>

                        <OtpInput value={otp} onChange={setOtp} />
                        <button type="button" onClick={handleSendOtp} disabled={isLoading || secondsLeft > 0} className="link self-start text-sm">
                            {secondsLeft > 0 ? `Send again in ${secondsLeft}s` : "Send a new code"}
                        </button>

                        <Input
                            label="New password"
                            autoComplete="new-password"
                            type="password"
                            placeholder="Minimum 8 characters"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />

                        <Input
                            label="Confirm new password"
                            autoComplete="new-password"
                            type="password"
                            placeholder="Must match new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />

                        <div className="mt-4 flex justify-between">
                            <button 
                                type="button" 
                                onClick={() => setStep(1)} 
                                className="link text-sm"
                            >
                                Change email
                            </button>
                            
                            <div className="flex gap-3">
                                <Button type="submit" disabled={isLoading || otp.length !== 6 || !newPassword || !confirmPassword} className="flex items-center gap-2">
                                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                                    Reset password
                                </Button>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </Modal>
    );
}