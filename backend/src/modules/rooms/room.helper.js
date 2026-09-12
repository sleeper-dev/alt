import bcrypt from "bcrypt";
import {
  addUserToRoom,
  getRoomUsers,
  removeUserFromRoom,
  roomPresence,
} from "#src/socket/presence.js";

export const joinRoom = async ({ io, socket, room, password = "" }) => {
  const normalized = room.name.toLowerCase().trim();
  const userId = socket.user._id.toString();

  if (socket.currentRoom === normalized) {
    return socket.emit("room:joined", {
      room: room.toJSON(),
      systemMessage: `Already in #${normalized}`,
    });
  }

  if (room.bannedUsers.some((id) => id.equals(socket.user._id))) {
    return socket.emit("room:join:error", "You are banned from this room");
  }

  const isOwner = socket.user._id.equals(room.ownerId);

  if (room.isPrivate && !isOwner) {
    if (!password) {
      return socket.emit("room:join:error", "Room password required");
    }

    const isMatch = await bcrypt.compare(password, room.password);

    if (!isMatch) {
      return socket.emit("room:join:error", "Invalid room password");
    }
  }

  if (socket.currentRoom) {
    await leaveRoom(io, socket, socket.currentRoom);
  }

  socket.join(normalized);
  socket.currentRoom = normalized;

  const wasAlreadyInRoom = roomPresence.get(normalized)?.has(userId) ?? false;

  addUserToRoom(normalized, userId);

  if (!wasAlreadyInRoom) {
    socket.to(normalized).emit("system:message", {
      roomName: normalized,
      content: `--> ${socket.user.username} has joined the room`,
      createdAt: new Date(),
      system: true,
    });
  }

  await emitRoomUsers(io, normalized);

  socket.emit("room:joined", {
    room: room.toJSON(),
    systemMessage: `Joined #${normalized}`,
  });
};

export const leaveRoom = async (io, socket, roomName) => {
  if (!roomName) return;

  const normalized = roomName.toLowerCase().trim();
  const userId = socket.user._id.toString();

  socket.leave(normalized);

  const room = roomPresence.get(normalized);
  const wasInRoom = room?.has(userId) ?? false;

  if (wasInRoom) {
    removeUserFromRoom(normalized, userId);
  }

  const stillInRoom = roomPresence.get(normalized)?.has(userId) ?? false;

  if (wasInRoom && !stillInRoom) {
    socket.to(normalized).emit("system:message", {
      roomName: normalized,
      content: `<-- ${socket.user.username} has left the room`,
      createdAt: new Date(),
      system: true,
    });
  }

  await emitRoomUsers(io, normalized);

  if (socket.currentRoom === normalized) {
    socket.currentRoom = null;
  }

  if (socket.joinedRooms) {
    socket.joinedRooms.delete(normalized);
  }

  socket.emit("room:left", {
    room: normalized,
  });
};

export const emitRoomUsers = (io, roomName) => {
  const room = roomPresence.get(roomName);

  if (!room) {
    io.to(roomName).emit("room:users", {
      roomName,
      users: [],
    });

    return;
  }

  const users = getRoomUsers(roomName);

  io.to(roomName).emit("room:users", {
    roomName,
    users,
  });
};
