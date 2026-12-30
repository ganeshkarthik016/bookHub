import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function AskClaudeButton({ question, label = "Ask in Claude" }) {
    const [clicked, setClicked] = useState(false);

    const handleClick = () => {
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
                className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
            >
                <Sparkles className="h-4 w-4" /> {label}
            </a>
            {clicked && (
                <p className="text-xs text-gray-500">
                    Question copied, so you can paste it if the box is empty. First time?{" "}
                    <Link to="/settings" className="font-medium text-blue-600 hover:underline">Connect your AI</Link>
                </p>
            )}
        </div>
    );
}
