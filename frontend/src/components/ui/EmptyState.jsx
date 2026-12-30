import { FolderOpen } from "lucide-react";
import Button from "./Button";

export default function EmptyState({
    icon: Icon = FolderOpen,
    title = "Nothing here yet",
    description = "",
    actionText,
    onAction
}) {
    return (
        <div className="flex w-full flex-col items-center px-4 py-14 text-center">
            <Icon className="h-9 w-9 text-gray-400" />
            <h2 className="mt-4 text-lg font-bold text-gray-900">{title}</h2>
            <p className="mt-1 max-w-sm text-gray-600">{description}</p>
            {actionText && onAction && (
                <Button onClick={onAction} className="mt-5">
                    {actionText}
                </Button>
            )}
        </div>
    );
}
