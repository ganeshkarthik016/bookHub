import { useEffect, useRef } from "react";

export default function useClickOutside(ref, onOutside) {
    const callback = useRef(onOutside);

    useEffect(() => {
        callback.current = onOutside;
    });

    useEffect(() => {
        const handleClick = (event) => {
            if (!ref.current?.contains(event.target)) callback.current();
        };
        const handleKey = (event) => {
            if (event.key === "Escape") callback.current();
        };
        document.addEventListener("mousedown", handleClick);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("keydown", handleKey);
        };
    }, [ref]);
}
