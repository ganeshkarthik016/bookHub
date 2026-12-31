import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

// Redux Actions & Services
import { loginSuccess, logout } from "./store/slices/authSlice"; 
import { getCurrentUser } from "./services/auth.service";

// Layouts & Global Components
import { MainLayout, AuthLayout, RequireLogin, Loading } from "./components/index.js"; 
import GlobalModals from "./components/GlobalModals";

// Pages
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Inbox from "./pages/Inbox";
import Profile from "./pages/Profile";
import NoteDetails from "./pages/NoteDetails";
import PlaylistDetails from "./pages/PlaylistDetails";
import MyNotes from "./pages/MyNotes";
import MyPlaylists from "./pages/MyPlaylists";
import MyWrittenNotes from "./pages/MyWrittenNotes";
import WrittenNoteDetails from "./pages/WrittenNoteDetails";
import NotFound from "./pages/NotFound";
import EmailVerification from "./pages/EmailVerification";
import AccountSettings from "./pages/AccountSettings";
import Activity from "./pages/Activity";

function App() {
    const dispatch = useDispatch();
    const { isAuthenticated } = useSelector((state) => state.auth);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const user = await getCurrentUser();
                if (user) {
                    dispatch(loginSuccess(user));
                } else {
                    dispatch(logout()); // CHANGED
                }
            } catch {
                dispatch(logout()); // CHANGED
            } finally {
                setIsCheckingAuth(false);
            }
        };

        checkAuth();
    }, [dispatch]);

    if (isCheckingAuth) {
        return (
            <Loading className="min-h-svh" />
        );
    }

    return (
        <BrowserRouter>
            {/* Renders any modal triggered by Redux */}
            <GlobalModals /> 
            
            {/* THE MISSING ROUTES TAG IS BACK! */}
            <Routes>
                
                {/* --- PUBLIC ROUTES (Auth) --- */}
                <Route element={<AuthLayout authentication={false} />}>
                    <Route 
                        path="/login" 
                        element={<Login />} 
                    />
                    <Route 
                        path="/signup" 
                        element={<Signup />} 
                    />
                </Route>

                <Route element={<MainLayout />}>
                    {/* --- GUESTS CAN OPEN THESE --- */}
                    <Route path="/guest" element={isAuthenticated ? <Navigate to="/" replace /> : <Home />} />
                    <Route path="/search" element={<Search />} />
                    <Route path="/notes/:noteId" element={<NoteDetails />} />
                    <Route path="/playlists/:playlistId" element={<PlaylistDetails />} />

                    {/* --- LOGIN NEEDED --- */}
                    <Route element={<RequireLogin />}>
                        <Route index element={<Home />} />
                        <Route path="/inbox" element={<Inbox />} />
                        <Route path="/notes" element={<MyNotes />} />
                        <Route path="/playlists" element={<MyPlaylists />} />
                        <Route path="/written-notes" element={<MyWrittenNotes />} />
                        <Route path="/written-notes/:blogId" element={<WrittenNoteDetails />} />
                        <Route path="/verify-email" element={<EmailVerification />} />
                        <Route path="/settings" element={<AccountSettings />} />
                        <Route path="/activity" element={<Activity />} />
                        <Route path="/profile/:userName" element={<Profile />} />
                    </Route>
                </Route>

                {/* --- 404 CATCH-ALL --- */}
                <Route path="*" element={<NotFound />} />
                
            </Routes>
        </BrowserRouter>
    );
}

export default App;
