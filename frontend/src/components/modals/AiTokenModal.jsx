import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check, Copy, Loader2, Sparkles, Trash2 } from "lucide-react";
import { closeModal } from "../../store/slices/uiSlice";
import { getAiTokenStatus, generateAiToken, revokeAiToken } from "../../services/user.service";
import conf from "../../conf/conf";
import Modal from "../ui/Modal";
import Button from "../ui/Button";

const mcpUrl = new URL("/mcp", conf.apiURL).href;

function CopyField({ label, value }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div>
            <p className="mb-1 text-sm font-medium text-gray-700">{label}</p>
            <div className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2">
                <code className="min-w-0 flex-1 break-all py-1 text-xs text-gray-800">{value}</code>
                <button type="button" onClick={copy} aria-label={`Copy ${label}`} className="rounded p-1.5 text-gray-500 hover:bg-gray-200 hover:text-gray-800">
                    {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                </button>
            </div>
        </div>
    );
}

export default function AiTokenModal() {
    const dispatch = useDispatch();
    const { activeModal } = useSelector((state) => state.ui);
    const isOpen = activeModal === "AI_TOKEN";

    const [createdAt, setCreatedAt] = useState(null);
    const [token, setToken] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isOpen) return;
        getAiTokenStatus()
            .then((status) => setCreatedAt(status.createdAt))
            .catch((err) => setError(err.message || "Failed to load AI token"))
            .finally(() => setIsLoading(false));
    }, [isOpen]);

    const run = async (action) => {
        setError("");
        setIsLoading(true);
        try {
            await action();
        } catch (err) {
            setError(err.message || "Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    const generate = () => {
        if (createdAt && !window.confirm("Your current token will stop working. Generate a new one?")) return;
        run(async () => {
            const data = await generateAiToken();
            setToken(data.token);
            setCreatedAt(data.createdAt);
        });
    };

    const revoke = () => {
        if (!window.confirm("AI apps using this token will lose access. Revoke it?")) return;
        run(async () => {
            await revokeAiToken();
            setToken("");
            setCreatedAt(null);
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={() => dispatch(closeModal())} title="Connect your AI" maxWidth="max-w-lg">
            <div className="flex flex-col gap-4">
                {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-100">{error}</div>}

                <p className="text-sm text-gray-600">
                    Let an AI app like Claude search and read your notes, then summarize them or quiz you. It can&apos;t change or delete anything.
                </p>

                {token ? (
                    <>
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                            Copy this token now. You won&apos;t see it again. Anyone who has it can read your notes, including private ones.
                        </div>
                        <CopyField label="AI token" value={token} />
                        <CopyField label="Server URL" value={mcpUrl} />
                        <div className="text-sm text-gray-600">
                            <p className="font-medium text-gray-700">Connect in Claude</p>
                            <ol className="mt-1 list-decimal space-y-1 pl-5">
                                <li>Open Customize, then Connectors, and add a custom connector.</li>
                                <li>Paste the server URL.</li>
                                <li>Choose API key, sent as Authorization: Bearer, and paste the token.</li>
                            </ol>
                        </div>
                        <CopyField
                            label="Or connect in Claude Code"
                            value={`claude mcp add --transport http bookhub ${mcpUrl} --header "Authorization: Bearer ${token}"`}
                        />
                    </>
                ) : (
                    !isLoading && (
                        <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                            {createdAt
                                ? `You have an active token, created on ${new Date(createdAt).toLocaleDateString()}. Lost it? Generate a new one.`
                                : "You don't have an AI token yet."}
                        </p>
                    )
                )}

                <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                    {createdAt && (
                        <Button bgColor="bg-red-50" textColor="text-red-600" onClick={revoke} disabled={isLoading} className="flex items-center gap-2">
                            <Trash2 className="h-4 w-4" /> Revoke
                        </Button>
                    )}
                    {token ? (
                        <Button onClick={() => dispatch(closeModal())}>Done</Button>
                    ) : (
                        <Button onClick={generate} disabled={isLoading} className="flex items-center gap-2">
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                            {createdAt ? "Generate new token" : "Generate AI token"}
                        </Button>
                    )}
                </div>
            </div>
        </Modal>
    );
}
