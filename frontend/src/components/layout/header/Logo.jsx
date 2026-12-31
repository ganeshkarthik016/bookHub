import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Menu } from "lucide-react";
import { saveSidebarHidden, toggleSidebar } from "../../../store/slices/uiSlice";
import { isFocusPage } from "../../../utils/layout.js";

export default function Logo() {
    const dispatch = useDispatch();
    const { pathname } = useLocation();
    const { isSidebarHidden } = useSelector((state) => state.ui);
    const { isAuthenticated } = useSelector((state) => state.auth);

    const handleMenu = () => {
        const isDesktop = window.matchMedia("(min-width: 64rem)").matches;
        if (isDesktop && !isFocusPage(pathname)) dispatch(saveSidebarHidden(!isSidebarHidden));
        else dispatch(toggleSidebar());
    };

    return (
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {isAuthenticated && (
                <button type="button" onClick={handleMenu} aria-label="Menu" className="icon-button">
                    <Menu className="h-5 w-5" />
                </button>
            )}
            <Link to={isAuthenticated ? "/" : "/guest"} className="rounded px-1 text-xl font-bold tracking-tight text-blue-700">
                BookHub
            </Link>
        </div>
    );
}
