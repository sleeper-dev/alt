import { useRoomSocket } from "@/features/chat/hooks/useRoomSocket";
import { useTyping } from "@/features/chat/hooks/useTyping";
import { createRoom, getRooms } from "@/features/rooms/rooms.api";
import { useSocket } from "@/features/socket/SocketProvider";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export const useChatState = () => {
  const { socket } = useSocket();

  const { typingUsers } = useTyping();

  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);

  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomTopic, setNewRoomTopic] = useState("");

  const [isPrivate, setIsPrivate] = useState(false);
  const [roomPassword, setRoomPassword] = useState("");

  const [creating, setCreating] = useState(false);

  useRoomSocket({
    rooms,
    setRooms,
    setActiveRoom,
  });

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setRoomsError(null);

        const data = await getRooms();

        setRooms(data);
      } catch (error) {
        console.error("Failed to load rooms:", error);
        setRoomsError("Failed to load rooms");
      } finally {
        setLoadingRooms(false);
      }
    };

    fetchRooms();
  }, []);

  const joinRoom = (roomName, password = "") => {
    if (!socket) return;

    if (activeRoom?.name === roomName) {
      return;
    }

    socket.emit("room:join", {
      roomName,
      password,
    });
  };

  const leaveRoom = () => {
    if (!socket || !activeRoom) return;

    socket.emit("room:leave");
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();

    const name = newRoomName.trim();
    const topic = newRoomTopic.trim();
    const password = roomPassword.trim();

    if (!name) return;

    if (isPrivate && !password) {
      toast.error("Private rooms require a password!");
      return;
    }

    try {
      setCreating(true);

      const newRoom = await createRoom({
        name,
        topic,
        isPrivate,
        password: isPrivate ? password : undefined,
      });

      setRooms((currentRooms) => [...currentRooms, newRoom]);

      socket?.emit("room:join", {
        roomName: newRoom.name,
        password: isPrivate ? password : "",
      });

      resetCreateRoomForm();

      toast.success(`Room #${newRoom.name} created`);
    } catch (error) {
      console.error("Failed to create room:", error);

      toast.error(error?.response?.data?.message || "Failed to create room");
    } finally {
      setCreating(false);
    }
  };

  const resetCreateRoomForm = () => {
    setNewRoomName("");
    setNewRoomTopic("");
    setIsPrivate(false);
    setRoomPassword("");
    setShowCreateModal(false);
  };

  return {
    rooms,
    setRooms,

    activeRoom,
    setActiveRoom,

    loadingRooms,
    roomsError,

    joinRoom,
    leaveRoom,

    showCreateModal,
    setShowCreateModal,

    newRoomName,
    setNewRoomName,

    newRoomTopic,
    setNewRoomTopic,

    isPrivate,
    setIsPrivate,

    roomPassword,
    setRoomPassword,

    creating,
    handleCreateRoom,

    typingUsers,
  };
};
