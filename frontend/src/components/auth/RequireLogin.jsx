import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export default function RequireLogin() {
    const { isAuthenticated } = useSelector((state) => state.auth);
    const { pathname, search } = useLocation();
    const [cameAsGuest] = useState(!isAuthenticated);

    if (isAuthenticated) return <Outlet />;

    // someone who just logged out should not be sent back here
    return <Navigate to="/login" state={cameAsGuest ? { from: pathname + search } : null} replace />;
}
