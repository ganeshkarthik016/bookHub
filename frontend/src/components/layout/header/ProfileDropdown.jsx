import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { User, LogOut, Settings } from "lucide-react";
import { logoutUser } from "../../../services/auth.service"; 
import { logout } from "../../../store/slices/authSlice";
import Avatar from "../../ui/Avatar.jsx";
import useClickOutside from "../../../hooks/useClickOutside.js";

const itemStyle = "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left font-medium text-gray-800 hover:bg-gray-100";

export default function ProfileDropdown() {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    useClickOutside(menuRef, () => setIsOpen(false));

    if (!user) return null;

    const handleLogout = async () => {
        setIsOpen(false);
        try {
            await logoutUser();
            dispatch(logout()); // CHANGED
            navigate("/login");
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    return (
        <div className="relative" ref={menuRef}>
            <button type="button" onClick={() => setIsOpen(!isOpen)} aria-label="Account menu" aria-expanded={isOpen} className="flex rounded-full">
                <Avatar user={user} />
            </button>

            {isOpen && (
                <div className="animate-pop absolute right-0 mt-2 w-56 rounded-xl bg-white p-1.5 shadow-lg">
                    <p className="truncate px-3 py-2 text-sm text-gray-600">@{user.userName}</p>
                    <Link to={`/profile/${user.userName}`} className={itemStyle} onClick={() => setIsOpen(false)}>
                        <User className="h-4 w-4" /> Profile
                    </Link>
                    <Link to="/settings" className={itemStyle} onClick={() => setIsOpen(false)}>
                        <Settings className="h-4 w-4" /> Settings
                    </Link>
                    <button type="button" className={itemStyle} onClick={handleLogout}>
                        <LogOut className="h-4 w-4" /> Log out
                    </button>
                </div>
            )}
        </div>
    );
}
