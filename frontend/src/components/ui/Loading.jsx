import { Loader2 } from "lucide-react";

export default function Loading({ className = "min-h-[40svh]" }) {
    return (
        <div role="status" className={`flex items-center justify-center ${className}`}>
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="sr-only">Loading</span>
        </div>
    );
}
