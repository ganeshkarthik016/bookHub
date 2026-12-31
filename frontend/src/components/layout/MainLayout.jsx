import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "./header/Header.jsx";
import Sidebar from "./sidebar/Sidebar.jsx";
import RightSidebar from "./sidebar/RightSidebar.jsx";
import { isFocusPage } from "../../utils/layout.js";

export default function MainLayout() {
    const { pathname } = useLocation();
    const { isAuthenticated } = useSelector((state) => state.auth);
    const mainRef = useRef(null);

    useEffect(() => {
        mainRef.current?.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="flex h-svh flex-col overflow-hidden bg-gray-100">
            <Header />
            <div className="flex min-h-0 flex-1">
                {isAuthenticated && <Sidebar />}
                <main ref={mainRef} className="min-w-0 flex-1 overflow-y-auto">
                    <div className={`mx-auto w-full px-4 pt-5 pb-16 sm:px-6 sm:pt-8 ${isFocusPage(pathname) ? "max-w-2xl" : "max-w-5xl"}`}>
                        <Outlet />
                    </div>
                </main>
                {isAuthenticated && pathname === "/" && <RightSidebar />}
            </div>
        </div>
    );
}
