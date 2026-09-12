import { useSocket } from "@/features/socket/SocketProvider";
import { useEffect, useRef } from "react";

export const useRoomSocket = ({ rooms, setRooms, setActiveRoom }) => {
  const { socket } = useSocket();

  const roomsRef = useRef(rooms);

  useEffect(() => {
    roomsRef.current = rooms;
  }, [rooms]);

  useEffect(() => {
    if (!socket) return;

    const handleRoomJoined = ({ room }) => {
      if (!room) return;

      setRooms((currentRooms) =>
        currentRooms.map((currentRoom) => {
          if (currentRoom._id !== room._id) {
            return currentRoom;
          }

          return {
            ...currentRoom,
            ...room,
          };
        }),
      );

      setActiveRoom((currentRoom) => ({
        ...currentRoom,
        ...room,
      }));
    };

    const handleRoomLeft = ({ room }) => {
      setActiveRoom((currentRoom) => {
        if (currentRoom?.name !== room) {
          return currentRoom;
        }

        return null;
      });
    };

    const handleRoomDeleted = ({ roomName }) => {
      setRooms((currentRooms) =>
        currentRooms.filter((currentRoom) => currentRoom.name !== roomName),
      );

      setActiveRoom((currentRoom) => {
        if (currentRoom?.name !== roomName) {
          return currentRoom;
        }

        return null;
      });
    };

    const handleRoomUpdated = ({ room }) => {
      setRooms((currentRooms) =>
        currentRooms.map((currentRoom) => {
          if (currentRoom._id !== room._id) {
            return currentRoom;
          }

          return {
            ...currentRoom,
            name: room.name,
            topic: room.topic,
            isPrivate: room.isPrivate,
            slowMode: room.slowMode,
          };
        }),
      );

      setActiveRoom((currentRoom) => {
        if (currentRoom?._id !== room._id) {
          return currentRoom;
        }

        return {
          ...currentRoom,
          name: room.name,
          topic: room.topic,
          isPrivate: room.isPrivate,
          slowMode: room.slowMode,
        };
      });
    };

    const handleRoomKicked = ({ roomName }) => {
      setActiveRoom((currentRoom) => {
        if (currentRoom?.name !== roomName) {
          return currentRoom;
        }

        return null;
      });
    };

    const handleRoomBanned = ({ roomName }) => {
      setActiveRoom((currentRoom) => {
        if (currentRoom?.name !== roomName) {
          return currentRoom;
        }

        return null;
      });
    };

    socket.on("room:joined", handleRoomJoined);
    socket.on("room:left", handleRoomLeft);
    socket.on("room:deleted", handleRoomDeleted);
    socket.on("room:updated", handleRoomUpdated);
    socket.on("room:kicked", handleRoomKicked);
    socket.on("room:banned", handleRoomBanned);

    return () => {
      socket.off("room:joined", handleRoomJoined);
      socket.off("room:left", handleRoomLeft);
      socket.off("room:deleted", handleRoomDeleted);
      socket.off("room:updated", handleRoomUpdated);
      socket.off("room:kicked", handleRoomKicked);
      socket.off("room:banned", handleRoomBanned);
    };
  }, [socket, setRooms, setActiveRoom]);
};
