import { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Home, FileText, ListMusic, Inbox, X, PenLine, Heart } from "lucide-react";
import { closeSidebar } from "../../../store/slices/uiSlice.js";
import { isFocusPage } from "../../../utils/layout.js";

const navItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "My notes", path: "/notes", icon: FileText },
    { name: "Written notes", path: "/written-notes", icon: PenLine },
    { name: "Playlists", path: "/playlists", icon: ListMusic },
    { name: "Inbox", path: "/inbox", icon: Inbox },
    { name: "My activity", path: "/activity", icon: Heart },
];

function NavLinks() {
    return (
        <nav aria-label="Main" className="space-y-1 p-3">
            {navItems.map((item) => (
                <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium ${
                            isActive ? "bg-white font-semibold text-blue-700 shadow-sm" : "text-gray-700 hover:bg-gray-200/70"
                        }`
                    }
                >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.name}
                </NavLink>
            ))}
        </nav>
    );
}

export default function Sidebar() {
    const dispatch = useDispatch();
    const { pathname } = useLocation();
    const { isSidebarOpen, isSidebarHidden } = useSelector((state) => state.ui);

    useEffect(() => {
        dispatch(closeSidebar());
    }, [pathname, dispatch]);

    useEffect(() => {
        if (!isSidebarOpen) return;
        const handleKey = (e) => e.key === "Escape" && dispatch(closeSidebar());
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [isSidebarOpen, dispatch]);

    return (
        <>
            {!isSidebarHidden && !isFocusPage(pathname) && (
                <aside className="hidden w-56 shrink-0 overflow-y-auto lg:block">
                    <NavLinks />
                </aside>
            )}

            {isSidebarOpen && (
                <div className="animate-pop fixed inset-0 z-50 bg-blue-900/50" onClick={() => dispatch(closeSidebar())}>
                    <aside
                        className="animate-slide-in h-full w-72 max-w-[85vw] overflow-y-auto bg-gray-100 shadow-xl"
                        onClick={(e) => e.target.closest("a") ? dispatch(closeSidebar()) : e.stopPropagation()}
                    >
                        <div className="flex h-16 items-center justify-between pr-3 pl-6">
                            <span className="text-xl font-bold text-blue-700">BookHub</span>
                            <button type="button" autoFocus onClick={() => dispatch(closeSidebar())} aria-label="Close menu" className="icon-button">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <NavLinks />
                    </aside>
                </div>
            )}
        </>
    );
}
