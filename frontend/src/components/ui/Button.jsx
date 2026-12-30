export default function Button({
    children,
    type = "button",
    bgColor = "bg-blue-600 hover:bg-blue-700",
    textColor = "text-white",
    className = "",
    ...props
}) {
    return (
        <button
            type={type}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold whitespace-nowrap disabled:opacity-50 ${bgColor} ${textColor} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
