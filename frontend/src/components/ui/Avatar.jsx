const sizes = {
    xs: "h-6 w-6 text-xs",
    sm: "h-10 w-10 text-sm",
    md: "h-12 w-12 text-base",
    lg: "h-24 w-24 text-3xl sm:h-28 sm:w-28",
};

export default function Avatar({ user, size = "sm", className = "" }) {
    const style = `${sizes[size]} shrink-0 rounded-full ${className}`;

    if (user?.profilePic?.url) {
        return <img src={user.profilePic.url} alt="" className={`${style} object-cover`} />;
    }
    return (
        <span aria-hidden="true" className={`${style} flex items-center justify-center bg-blue-100 font-semibold text-blue-800`}>
            {(user?.userName || "?")[0].toUpperCase()}
        </span>
    );
}
