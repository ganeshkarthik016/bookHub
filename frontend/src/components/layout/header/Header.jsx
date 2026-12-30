import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import Logo from "./Logo.jsx";
import SearchBar from "./SearchBar.jsx";
import ProfileDropdown from "./ProfileDropdown.jsx";
import NotificationDropdown from "./NotificationDropdown.jsx";

export default function Header() {
    return (
        <header className="z-40 flex h-16 w-full shrink-0 items-center gap-3 bg-gray-100 px-3 sm:px-4">
            <Logo />
            <SearchBar />
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
                <Link to="/search" aria-label="Search" className="icon-button md:hidden">
                    <Search className="h-5 w-5" />
                </Link>
                <NotificationDropdown />
                <ProfileDropdown />
            </div>
        </header>
    );
}
