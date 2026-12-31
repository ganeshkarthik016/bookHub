import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import useRequireLogin from "../../hooks/useRequireLogin";

export default function AskClaudeButton({ question, label = "Ask in Claude" }) {
    const [clicked, setClicked] = useState(false);

    const requireLogin = useRequireLogin();

    const handleClick = (e) => {
        if (!requireLogin("ask your AI")) return e.preventDefault();
        navigator.clipboard?.writeText(question).catch(() => {});
        setClicked(true);
    };

    return (
        <div className="flex flex-col items-start gap-1">
            <a
                href={`https://claude.ai/new?q=${encodeURIComponent(question)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleClick}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 font-semibold whitespace-nowrap text-blue-800 hover:bg-blue-200"
            >
                <Sparkles className="h-4 w-4" /> {label}
            </a>
            {clicked && (
                <p className="text-sm text-gray-600">
                    Question copied, so you can paste it if the box is empty. First time?{" "}
                    <Link to="/settings" className="link">Connect your AI</Link>
                </p>
            )}
        </div>
    );
}
