import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";
import Logo from "./Logo.jsx";
import SearchBar from "./SearchBar.jsx";
import ProfileDropdown from "./ProfileDropdown.jsx";
import NotificationDropdown from "./NotificationDropdown.jsx";

function GuestLinks() {
    const { pathname, search } = useLocation();
    const state = { from: pathname === "/guest" ? "/" : pathname + search };

    return (
        <>
            <Link to="/login" state={state} className="rounded-lg px-3 py-2 font-semibold whitespace-nowrap text-gray-800 hover:bg-gray-200">Log in</Link>
            <Link to="/signup" state={state} className="rounded-lg bg-blue-600 px-3 py-2 font-semibold whitespace-nowrap text-white hover:bg-blue-700 sm:px-4">Sign up</Link>
        </>
    );
}

export default function Header() {
    const { isAuthenticated } = useSelector((state) => state.auth);

    return (
        <header className="z-40 flex h-16 w-full shrink-0 items-center gap-3 bg-gray-100 px-3 sm:px-4">
            <Logo />
            <SearchBar />
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
                <Link to="/search" aria-label="Search" className="icon-button md:hidden">
                    <Search className="h-5 w-5" />
                </Link>
                {isAuthenticated ? (
                    <>
                        <NotificationDropdown />
                        <ProfileDropdown />
                    </>
                ) : (
                    <GuestLinks />
                )}
            </div>
        </header>
    );
}
