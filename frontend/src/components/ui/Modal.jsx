import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    maxWidth = "max-w-2xl"
}) {
    const titleId = useId();
    const panelRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!isOpen) return;
        const previousFocus = document.activeElement;
        panelRef.current?.focus();

        const handleKey = (event) => {
            if (event.key === "Escape") onCloseRef.current();
            if (event.key !== "Tab") return;

            const items = [...panelRef.current.querySelectorAll("a[href], button:not(:disabled), input:not(:disabled), textarea, select")];
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && [first, panelRef.current].includes(document.activeElement)) {
                event.preventDefault();
                last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
            }
        };
        document.addEventListener("keydown", handleKey);

        return () => {
            document.removeEventListener("keydown", handleKey);
            previousFocus?.focus?.();
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="animate-pop fixed inset-0 z-50 flex items-center justify-center bg-blue-900/50 p-3 sm:p-4">
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className={`flex max-h-[calc(100svh-1.5rem)] w-full ${maxWidth} flex-col rounded-2xl bg-white shadow-xl`}
            >
                <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-2 sm:px-6">
                    <h2 id={titleId} className="text-xl font-bold text-gray-900">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="icon-button -mr-2">
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="overflow-y-auto overscroll-contain px-5 pt-2 pb-5 sm:px-6 sm:pb-6">{children}</div>
            </div>
        </div>
    );
}
