import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { closeModal } from "../../store/slices/uiSlice";
import Modal from "../ui/Modal";

const linkStyle = "flex-1 rounded-lg px-4 py-2 text-center font-semibold whitespace-nowrap";

export default function LoginModal() {
    const dispatch = useDispatch();
    const { pathname, search } = useLocation();
    const { activeModal, loginReason } = useSelector((state) => state.ui);

    const close = () => dispatch(closeModal());
    const linkProps = { state: { from: pathname + search }, onClick: close };

    return (
        <Modal isOpen={activeModal === "LOGIN"} onClose={close} title={`Log in to ${loginReason}`} maxWidth="max-w-md">
            <p className="text-gray-700">You&apos;re looking around as a guest. An account is free, and you&apos;ll come back to this page.</p>
            <div className="mt-6 flex gap-3">
                <Link to="/login" {...linkProps} className={`${linkStyle} bg-blue-600 text-white hover:bg-blue-700`}>Log in</Link>
                <Link to="/signup" {...linkProps} className={`${linkStyle} bg-gray-100 text-gray-800 hover:bg-gray-200`}>Sign up</Link>
            </div>
        </Modal>
    );
}
