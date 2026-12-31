import { useDispatch, useSelector } from "react-redux";
import { askToLogin } from "../store/slices/uiSlice";

// returns true for logged-in users, and asks guests to log in
export default function useRequireLogin() {
    const dispatch = useDispatch();
    const { isAuthenticated } = useSelector((state) => state.auth);

    return (reason) => {
        if (!isAuthenticated) dispatch(askToLogin(reason));
        return isAuthenticated;
    };
}
