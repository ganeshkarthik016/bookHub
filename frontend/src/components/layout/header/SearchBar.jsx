import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function SearchBar() {
    const navigate = useNavigate();
    const { isAuthenticated } = useSelector((state) => state.auth);
    const label = isAuthenticated ? "Search notes and people" : "Search notes";

    const handleSearch = (e) => {
        e.preventDefault();
        const query = new FormData(e.currentTarget).get("q").trim();
        if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
    };

    return (
        <form role="search" onSubmit={handleSearch} className="relative mx-auto hidden w-full max-w-md md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
                type="search"
                name="q"
                aria-label={label}
                placeholder={label}
                className="w-full rounded-lg bg-white py-2 pr-3 pl-9 text-gray-900 shadow-sm placeholder:text-gray-500"
            />
        </form>
    );
}
