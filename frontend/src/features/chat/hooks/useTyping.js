import { useSocket } from "@/features/socket/SocketProvider";
import { useEffect, useState } from "react";

export const useTyping = () => {
  const { socket } = useSocket();

  const [typingUsers, setTypingUsers] = useState({});

  useEffect(() => {
    if (!socket) return;

    const handleTypingStart = ({ roomName, userId, username }) => {
      setTypingUsers((prev) => {
        const currentUsers = prev[roomName] || [];

        if (currentUsers.some((user) => user.userId === userId)) {
          return prev;
        }

        return {
          ...prev,
          [roomName]: [...currentUsers, { userId, username }],
        };
      });
    };

    const handleTypingStop = ({ roomName, userId }) => {
      setTypingUsers((prev) => {
        const currentUsers = prev[roomName] || [];

        const remainingUsers = currentUsers.filter(
          (user) => user.userId !== userId,
        );

        if (remainingUsers.length === 0) {
          const next = { ...prev };
          delete next[roomName];
          return next;
        }

        return {
          ...prev,
          [roomName]: remainingUsers,
        };
      });
    };

    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    return () => {
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
    };
  }, [socket]);

  return {
    typingUsers,
  };
};
