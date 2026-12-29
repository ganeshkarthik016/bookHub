import { createContext, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import conf from "../conf/conf";
import api from "../services/api";

const SocketContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const { user: currentUser } = useSelector((state) => state.auth);

    useEffect(() => {
        if (currentUser) {
            const socketInstance = io(conf.socketIOURL, {
                withCredentials: true,
            });
            let hasRetried = false;
            let isClosed = false;

            socketInstance.on("connect", () => {
                hasRetried = false;
            });

            socketInstance.on("connect_error", async (error) => {
                if (error.message !== "Unauthorized" || hasRetried) return;
                hasRetried = true;
                try {
                    await api.get("/users/get-current-user");
                    if (!isClosed) socketInstance.connect();
                } catch {
                    console.error("Live notifications disconnected");
                }
            });

            // eslint-disable-next-line react-hooks/set-state-in-effect
            setSocket(socketInstance);

            return () => {
                isClosed = true;
                socketInstance.disconnect();
            };
        } else {
            if (socket) {
                socket.disconnect();
                setSocket(null);
            }
        }
    }, [currentUser]);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};