import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../config.js";
import { AuthContext } from "./AuthContext.jsx";

const SocketContext = createContext(null);
export const useSocket = () => useContext(SocketContext);

export function SocketProvider({ children }) {
  const { user } = useContext(AuthContext);
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("user:online", user._id);
    });

    socket.on("presence:update", ({ userId, status }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (status === "online") next.add(userId);
        else next.delete(userId);
        return next;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id]);

  const joinGroup = (groupId) => socketRef.current?.emit("group:join", groupId);
  const leaveGroup = (groupId) => socketRef.current?.emit("group:leave", groupId);
  const joinDM = (roomId) => socketRef.current?.emit("dm:join", roomId);
  const emitTypingStart = (groupId, userName) => socketRef.current?.emit("typing:start", { groupId, userName });
  const emitTypingStop = (groupId) => socketRef.current?.emit("typing:stop", { groupId });
  const isOnline = (userId) => onlineUsers.has(userId?.toString());

  return (
    <SocketContext.Provider value={{
      socket: socketRef.current,
      joinGroup, leaveGroup, joinDM,
      emitTypingStart, emitTypingStop, isOnline, onlineUsers,
    }}>
      {children}
    </SocketContext.Provider>
  );
}
