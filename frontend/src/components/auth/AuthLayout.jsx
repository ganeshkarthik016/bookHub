import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight } from "lucide-react";
import Loading from "../ui/Loading.jsx";

function AuthLayout({ authentication = true }) {
    const { isAuthenticated, authChecked, user } = useSelector((state) => state.auth);

    const { state } = useLocation();
    const from = state?.from || "/";

    if (!authChecked) return <Loading className="min-h-svh" />;
    if (authentication && !isAuthenticated) return <Navigate to="/login" replace />;
    if (!authentication && isAuthenticated) return <Navigate to={user?.isVerified ? from : "/verify-email"} state={{ from }} replace />;

    return (
        <div className="grid min-h-svh bg-gray-100 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="banner hidden flex-col justify-between p-10 text-white lg:flex xl:p-14">
                <p className="text-2xl font-bold tracking-tight">BookHub</p>
                <div className="max-w-md">
                    <p className="text-4xl leading-tight font-bold text-balance xl:text-5xl">Your class&apos;s notes, in one place.</p>
                    <p className="mt-4 text-lg text-blue-100">Share PDFs, build playlists for each exam, and ask your AI to quiz you with page numbers.</p>
                </div>
                <span />
            </div>
            <div className="flex flex-col items-center px-4 py-8 sm:justify-center sm:py-12">
                <p className="mb-6 w-full max-w-md text-2xl font-bold tracking-tight text-blue-700 lg:hidden">BookHub</p>
                <div className="surface w-full max-w-md p-6 sm:p-8">
                    <Outlet />
                </div>
                <Link to="/guest" className="group mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold whitespace-nowrap text-blue-700 hover:bg-blue-100">
                    Continue as guest
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
            </div>
        </div>
    );
}

export default AuthLayout;
