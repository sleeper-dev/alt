import { useSocket } from "@/features/socket/SocketProvider";
import { useEffect } from "react";

export const useUserActivity = () => {
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    let timeout;

    const sendActivity = () => {
      clearTimeout(timeout);

      timeout = setTimeout(() => {
        socket.emit("user:activity");
      }, 500);
    };

    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    events.forEach((event) => {
      window.addEventListener(event, sendActivity);
    });

    socket.emit("user:activity");

    return () => {
      clearTimeout(timeout);

      events.forEach((event) => {
        window.removeEventListener(event, sendActivity);
      });
    };
  }, [socket]);
};
