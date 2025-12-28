import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

export default function useSocket(onConnect) {
  const socketRef = useRef(null);

  useEffect(() => {
    // connect only once
    if (socketRef.current) return;

    const socket = io("http://localhost:5000", {
      transports: ["websocket"], // ✅ faster, avoids polling delay
      reconnection: true,        // ✅ auto reconnect on network loss
      reconnectionAttempts: 5,   // retry 5 times
      reconnectionDelay: 2000,   // wait 2s between retries
    });

    socketRef.current = socket;

    socket.on("connect", () => console.log("✅ Socket connected"));
    socket.on("disconnect", () => console.log("❌ Socket disconnected"));

    if (onConnect) onConnect(socket);

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [onConnect]);

  return socketRef;
}
